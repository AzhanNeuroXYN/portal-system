import { Types } from 'mongoose';
import { JobPosting, IJobPosting } from '../../models/JobPosting.js';
import { UserRole } from '../../constants/roles.js';
import { CreateJobPostingInput, QueryJobsInput } from './job.validator.js';

export class JobService {
  /**
   * Post a new job or internship opportunity
   */
  static async createJob(
    universityId: string,
    userId: string,
    input: CreateJobPostingInput
  ): Promise<IJobPosting> {
    const job = await JobPosting.create({
      postedBy: new Types.ObjectId(userId),
      universityId: new Types.ObjectId(universityId),
      title: input.title,
      company: input.company,
      location: input.location,
      employmentType: input.employmentType,
      description: input.description,
      requirements: input.requirements || [],
      salaryRange: input.salaryRange || undefined,
      applicationUrl: input.applicationUrl,
      isActive: true,
      expiresAt: new Date(input.expiresAt),
    });

    await job.populate('postedBy', 'firstName lastName email role');
    return job;
  }

  /**
   * List jobs with filters for search, employment type, company, and location
   */
  static async listJobs(
    universityId: string,
    query: QueryJobsInput
  ): Promise<{
    jobs: IJobPosting[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const filter: any = {
      universityId: new Types.ObjectId(universityId),
    };

    if (query.isActive !== undefined) {
      filter.isActive = query.isActive;
    } else {
      filter.isActive = true;
      filter.expiresAt = { $gte: new Date() };
    }

    if (query.employmentType) {
      filter.employmentType = query.employmentType;
    }

    if (query.company) {
      filter.company = new RegExp(query.company, 'i');
    }

    if (query.location) {
      filter.location = new RegExp(query.location, 'i');
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { location: searchRegex },
        { description: searchRegex },
        { requirements: { $in: [searchRegex] } },
      ];
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      JobPosting.find(filter)
        .populate('postedBy', 'firstName lastName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      JobPosting.countDocuments(filter),
    ]);

    return {
      jobs,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Get single job posting details
   */
  static async getJobById(universityId: string, id: string): Promise<IJobPosting> {
    const job = await JobPosting.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    }).populate('postedBy', 'firstName lastName email role');

    if (!job) {
      const error: any = new Error('Job posting not found');
      error.statusCode = 404;
      error.code = 'JOB_NOT_FOUND';
      throw error;
    }

    return job;
  }

  /**
   * Close a job posting (Admin or author only)
   */
  static async closeJob(
    universityId: string,
    id: string,
    userId: string,
    role: string
  ): Promise<IJobPosting> {
    const job = await JobPosting.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!job) {
      const error: any = new Error('Job posting not found');
      error.statusCode = 404;
      error.code = 'JOB_NOT_FOUND';
      throw error;
    }

    if (role !== UserRole.ADMIN && job.postedBy.toString() !== userId) {
      const error: any = new Error('Access denied. You can only close your own job postings.');
      error.statusCode = 403;
      error.code = 'UNAUTHORIZED_JOB_CLOSURE';
      throw error;
    }

    job.isActive = false;
    await job.save();

    await job.populate('postedBy', 'firstName lastName email role');
    return job;
  }

  /**
   * Delete a job posting (Admin or author only)
   */
  static async deleteJob(
    universityId: string,
    id: string,
    userId: string,
    role: string
  ): Promise<void> {
    const job = await JobPosting.findOne({
      _id: new Types.ObjectId(id),
      universityId: new Types.ObjectId(universityId),
    });

    if (!job) {
      const error: any = new Error('Job posting not found');
      error.statusCode = 404;
      error.code = 'JOB_NOT_FOUND';
      throw error;
    }

    if (role !== UserRole.ADMIN && job.postedBy.toString() !== userId) {
      const error: any = new Error('Access denied. You can only delete your own job postings.');
      error.statusCode = 403;
      error.code = 'UNAUTHORIZED_JOB_DELETION';
      throw error;
    }

    await JobPosting.deleteOne({ _id: job._id });
  }
}
