import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { inflateRawSync } from "node:zlib";

import { canAccessFeature, getOrCreateUserByClerkId } from "@/app/components/lib/entitlementService";
import Template from "@/app/models/Template";

const MAX_TEMPLATE_CHARS = 1000000;
const DOCX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getOrCreateUserByClerkId(userId);
  const templates = await Template.find({ userId: user._id })
    .sort({ updatedAt: -1 })
    .select("_id name content fileName mimeType size updatedAt")
    .lean();

  return NextResponse.json({
    templates: templates.map((template) => ({
      id: template._id.toString(),
      name: template.name,
      content: template.content,
      fileName: template.fileName ?? null,
      mimeType: template.mimeType ?? null,
      size: template.size,
      updatedAt: template.updatedAt,
    })),
  });
}



export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const canUploadTemplates = await canAccessFeature(userId, "template_upload");
  if (!canUploadTemplates) {
    return NextResponse.json({ error: "Template uploads require Pro membership" }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as {
    name?: unknown;
    content?: unknown;
    contentBase64?: unknown;
    encoding?: unknown;
    fileName?: unknown;
    mimeType?: unknown;
    size?: unknown;
  } | null;

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const fileName = typeof body?.fileName === "string" ? body.fileName.trim() : null;
  const mimeType = typeof body?.mimeType === "string" ? body.mimeType.trim() : null;
  const content = extractTemplateContent({
    content: typeof body?.content === "string" ? body.content : "",
    contentBase64: typeof body?.contentBase64 === "string" ? body.contentBase64 : "",
    encoding: typeof body?.encoding === "string" ? body.encoding : "",
    fileName,
    mimeType,
  }).trim();
  const size = typeof body?.size === "number" ? body.size : content.length;

  if (name.length < 2) {
    return NextResponse.json({ error: "Template name is required" }, { status: 400 });
  }

  if (!content) {
    return NextResponse.json({ error: "Template content is required" }, { status: 400 });
  }

  if (content.length > MAX_TEMPLATE_CHARS) {
    return NextResponse.json({ error: "Template is too large" }, { status: 413 });
  }

  const user = await getOrCreateUserByClerkId(userId);
  const template = await Template.create({
    userId: user._id,
    name,
    content,
    fileName,
    mimeType,
    size,
  });

  return NextResponse.json(
    {
      template: {
        id: template._id.toString(),
        name: template.name,
        content: template.content,
        fileName: template.fileName,
        mimeType: template.mimeType,
        size: template.size,
        updatedAt: template.updatedAt,
      },
    },
    { status: 201 }
  );
}

function extractTemplateContent(input: {
  content: string;
  contentBase64: string;
  encoding: string;
  fileName: string | null;
  mimeType: string | null;
}) {
  const isDocx =
    input.mimeType === DOCX_MIME_TYPE ||
    Boolean(input.fileName?.toLowerCase().endsWith(".docx"));

  if (!isDocx) return input.content;

  if (!input.contentBase64) {
    throw new Error("DOCX templates must be uploaded as binary content");
  }

  const bytes = Buffer.from(input.contentBase64, "base64");
  return extractDocxText(bytes);
}

function extractDocxText(bytes: Buffer) {
  const parts: string[] = [];
  let offset = 0;

  while (offset + 30 <= bytes.length) {
    const signature = bytes.readUInt32LE(offset);
    if (signature !== 0x04034b50) {
      offset += 1;
      continue;
    }

    const compressionMethod = bytes.readUInt16LE(offset + 8);
    const compressedSize = bytes.readUInt32LE(offset + 18);
    const fileNameLength = bytes.readUInt16LE(offset + 26);
    const extraLength = bytes.readUInt16LE(offset + 28);
    const fileNameStart = offset + 30;
    const dataStart = fileNameStart + fileNameLength + extraLength;
    const dataEnd = dataStart + compressedSize;

    if (dataEnd > bytes.length) break;

    const entryName = bytes.subarray(fileNameStart, fileNameStart + fileNameLength).toString("utf8");
    const shouldRead =
      entryName === "word/document.xml" ||
      /^word\/(header|footer)\d+\.xml$/.test(entryName);

    if (shouldRead) {
      const compressed = bytes.subarray(dataStart, dataEnd);
      const xml =
        compressionMethod === 0
          ? compressed.toString("utf8")
          : inflateRawSync(compressed).toString("utf8");

      parts.push(xmlToText(xml));
    }

    offset = dataEnd;
  }

  const text = parts.join("\n\n").trim();
  if (!text) throw new Error("Could not read text from this DOCX template");
  return text;
}

function xmlToText(xml: string) {
  return xml
    .replace(/<\/w:p>/g, "\n")
    .replace(/<w:tab\s*\/>/g, "\t")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
