import { connectDB } from "@/app/components/lib/mongodb";
import User, { IUserDocument } from "@/app/models/User";

export interface CreateUserInput {
  clerkId: string;
  email: string;
  name: string;
  imageUrl?: string | null;
}

export const UserService = {
  async upsert(input: CreateUserInput): Promise<IUserDocument> {
    await connectDB();
    return User.upsertFromClerk(input);
  },

  async getByClerkId(clerkId: string): Promise<IUserDocument | null> {
    await connectDB();
    return User.findByClerkId(clerkId);
  },

  async getByClerkIdOrThrow(clerkId: string): Promise<IUserDocument> {
    const user = await this.getByClerkId(clerkId);
    if (!user) throw new Error(`User not found for clerkId: ${clerkId}`);
    return user;
  },

  async markDeleted(clerkId: string): Promise<IUserDocument | null> {
    await connectDB();
    return User.findOneAndUpdate(
      { clerkId },
      { $set: { status: "deleted", deletedAt: new Date() } },
      { new: true, runValidators: true }
    );
  },
};

export default UserService;
