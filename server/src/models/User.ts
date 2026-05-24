import mongoose, { Schema, Document } from 'mongoose'

export interface IUser extends Document {
  phone: string
  passwordHash: string
  name: string
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
)

export default mongoose.model<IUser>('User', UserSchema)
