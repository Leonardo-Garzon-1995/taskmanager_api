import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto'

const taskSchema = new mongoose.Schema({
    shortId: {
        type: String,
        unique: true,
        default: () => randomBytes(4).toString('hex')
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    completed: { type: Boolean, default: false }
},
{    timestamps: true }
)

export const Task = mongoose.model('Task', taskSchema);