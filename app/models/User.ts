import mongoose, { Document, Model, Schema } from "mongoose";

export type UserStatus = "active" | "suspended" | "deleted";

export interface IUser {
  clerkId: string;
  email: string;
  name: string;
  imageUrl?: string | null;
  status: UserStatus;
  billingCustomerId?: string | null;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends IUser, Document {}

export interface IUserModel extends Model<IUserDocument> {
  findByClerkId(clerkId: string): Promise<IUserDocument | null>;
  upsertFromClerk(data: Pick<IUser, "clerkId" | "email" | "name"> & Partial<IUser>): Promise<IUserDocument>;
}

// Users are identity records only. Plan, billing, and quota state live in separate collections.
const UserSchema = new Schema<IUserDocument, IUserModel>(
  {
    clerkId: {
      type: String,
      required: [true, "Clerk user id is required"],
      unique: true,
      index: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [120, "Name cannot exceed 120 characters"],
    },
    imageUrl: {
      type: String,
      default: null,
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended", "deleted"] satisfies UserStatus[],
      default: "active" satisfies UserStatus,
      index: true,
    },
    billingCustomerId: {
      type: String,
      default: null,
      trim: true,
      index: { sparse: true },
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        const { __v, ...clean } = ret;
        void __v;
        return clean;
      },
    },
  }
);

UserSchema.index({ email: 1 });
UserSchema.index({ status: 1, createdAt: -1 });

UserSchema.statics.findByClerkId = function (clerkId: string) {
  return this.findOne({ clerkId });
};

UserSchema.statics.upsertFromClerk = function (data) {
  return this.findOneAndUpdate(
    { clerkId: data.clerkId },
    {
      $set: {
        ...data,
        status: data.status ?? "active",
        deletedAt: data.deletedAt ?? null,
      },
    },
    { upsert: true, new: true, runValidators: true }
  );
};

const User: IUserModel =
  (mongoose.models.User as IUserModel) ||
  mongoose.model<IUserDocument, IUserModel>("User", UserSchema);

export default User;
