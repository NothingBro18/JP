const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    salary: { type: String, trim: true, default: '' },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    eligibility: {
      department: [String],
      minCGPA: { type: Number, default: 0 },
    },
    lastDate: {
      type: Date,
      required: [true, 'Last date to apply is required'],
    },
    status: {
      type: String,
      enum: ['Open', 'Closed', 'Filled'],
      default: 'Open',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
