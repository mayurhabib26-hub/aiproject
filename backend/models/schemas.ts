import mongoose, { Schema } from 'mongoose';

const ProductSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    brand: { type: String, required: true, index: true },
    category: { type: String, required: true, index: true },
    priceInr: { type: Number, required: true, index: true },
    originalPriceInr: { type: Number },
    rating: { type: Number, required: true },
    reviewCount: { type: Number, required: true },
    image: { type: String },
    visualVariant: { type: String, required: true },
    shortSpec: { type: String, required: true },
    description: { type: String, required: true },
    tags: [{ type: String }],
    collectionTags: [{ type: String }],
    specs: { type: Schema.Types.Mixed, required: true },
    advantages: [{ type: String }],
    disadvantages: [{ type: String }],
    aiSummary: { type: String, required: true },
    reviewSentiment: { type: Schema.Types.Mixed, required: true },
    externalUrl: { type: String, required: true },
    retailerName: { type: String, required: true },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    savedProductIds: [{ type: String }],
    compareProductIds: [{ type: String }],
    recentSearches: [{ type: String }],
    recentlyViewedIds: [{ type: String }],
    preferences: {
      preferredCategories: [{ type: String }],
      defaultBudgetMax: { type: Number, default: 80000 },
      prioritizeValue: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

const ChatSessionSchema = new Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    title: { type: String, required: true },
    messages: [{ type: Schema.Types.Mixed }],
  },
  { timestamps: true }
);

export const ProductModel =
  mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const UserModel =
  mongoose.models.User || mongoose.model('User', UserSchema);
export const ChatSessionModel =
  mongoose.models.ChatSession || mongoose.model('ChatSession', ChatSessionSchema);
