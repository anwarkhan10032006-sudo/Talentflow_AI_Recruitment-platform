const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    version: {
      type: Number,
      required: true,
      default: 1,
    },
    isActiveVersion: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    originalFileName: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number, // in bytes
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    rawText: {
      type: String,
      default: '',
    },

    // Extracted structured data
    extractedData: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      contactInfo: {
        linkedin: { type: String, default: '' },
        github: { type: String, default: '' },
        portfolio: { type: String, default: '' },
      },
      education: [
        {
          institution: { type: String, default: '' },
          degree: { type: String, default: '' },
          branch: { type: String, default: '' },
          cgpa: { type: Number, default: null },
          gpa: { type: Number, default: null },
          percentage: { type: Number, default: null },
          gradingScale: { type: String, default: '' }, // '10.0', '4.0', '100', 'unknown'
          academicStatus: {
            type: String,
            enum: ['provided', 'not_provided', 'needs_verification'],
            default: 'not_provided',
          },
          rawAcademicGrade: { type: String, default: '' },
          year: { type: String, default: '' },
          honors: { type: String, default: '' },
          academicDetails: { type: String, default: '' },
          sourceEvidence: { type: String, default: '' },
        },
      ],
      skills: [{ type: String }],
      projects: [
        {
          title: { type: String, default: '' },
          description: { type: String, default: '' },
          problemSolved: { type: String, default: '' },
          technologies: [{ type: String }],
          sourceEvidence: { type: String, default: '' },
        },
      ],
      experience: [
        {
          role: { type: String, default: '' },
          company: { type: String, default: '' },
          employmentType: { type: String, default: 'Full-time' },
          startDate: { type: String, default: '' },
          endDate: { type: String, default: '' },
          duration: { type: String, default: '' },
          responsibilities: [{ type: String }],
          technologies: [{ type: String }],
          contributions: [{ type: String }],
          highlights: [{ type: String }],
          summary: { type: String, default: '' },
          sourceEvidence: { type: String, default: '' },
        },
      ],
      internships: [
        {
          role: { type: String, default: '' },
          company: { type: String, default: '' },
          employmentType: { type: String, default: 'Internship' },
          startDate: { type: String, default: '' },
          endDate: { type: String, default: '' },
          duration: { type: String, default: '' },
          responsibilities: [{ type: String }],
          technologies: [{ type: String }],
          contributions: [{ type: String }],
          description: { type: String, default: '' },
          summary: { type: String, default: '' },
          sourceEvidence: { type: String, default: '' },
        },
      ],
      certifications: [
        {
          name: { type: String, default: '' },
          issuer: { type: String, default: '' },
          status: { type: String, default: '' },
          qualificationType: { type: String, default: 'Certification' },
          licenseNumber: { type: String, default: '' },
          year: { type: String, default: '' },
          completionDate: { type: String, default: '' },
          expiryDate: { type: String, default: '' },
          details: { type: String, default: '' },
          sourceEvidence: { type: String, default: '' },
        },
      ],
      achievements: [mongoose.Schema.Types.Mixed],
      additionalInfo: {
        languages: [{ type: String }],
        interests: [{ type: String }],
        availability: { type: String, default: '' },
        workPreference: { type: String, default: '' },
        other: { type: String, default: '' },
      },
    },

    // Detailed Extraction & Processing Diagnostics
    extractionDiagnostics: {
      originalFileName: { type: String, default: '' },
      fileFormat: { type: String, default: '' },
      fileSize: { type: Number, default: 0 },
      pageCount: { type: Number, default: 1 },
      extractionMethod: { type: String, default: '' },
      characterCount: { type: Number, default: 0 },
      wordCount: { type: Number, default: 0 },
      isScannedOrImageBased: { type: Boolean, default: false },
      ocrApplied: { type: Boolean, default: false },
      validationPassed: { type: Boolean, default: true },
      geminiModelUsed: { type: String, default: '' },
      geminiStatus: { type: String, default: '' },
      extractedAt: { type: Date, default: Date.now },
    },

    // Gemini AI Analysis Results
    analysis: {
      summary: { type: String, default: '' },
      technicalSkills: [{ type: String }],
      projectsSummary: { type: String, default: '' },
      educationSummary: { type: String, default: '' },
      experienceSummary: { type: String, default: '' },
      strengths: [{ type: String }],
      improvementSuggestions: [{ type: String }],
      careerReadinessScore: { type: Number, default: 75 }, // 0 - 100
    },
    analysisSource: {
      type: String,
      enum: ['gemini', 'fallback', 'cached'],
      default: 'fallback',
    },
    analysisModel: {
      type: String,
      default: '',
    },

    // Dynamic Gemini AI Skill Gap & Career Roadmap (Resume-Specific Cache)
    skillGapAnalysis: {
      targetJobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
      targetJobTitle: { type: String, default: '' },
      generatedAt: { type: Date },
      analysisSource: { type: String, default: '' },
      analysisModel: { type: String, default: '' },
      matchingSkills: [{ type: String }],
      missingSkills: [{ type: String }],
      recommendedLearningTopics: [
        {
          skill: { type: String, default: '' },
          category: { type: String, default: 'essential' }, // 'essential' | 'high_value' | 'optional_advanced'
          priorityBadge: { type: String, default: 'Essential' },
          shortExplanation: { type: String, default: '' },
          targetJobRoles: [{ type: String }],
          whyRecommended: { type: String, default: '' },
          requiredOrPreferred: { type: String, default: '' },
          whatCandidateKnows: { type: String, default: '' },
          whatKnowledgeIsMissing: { type: String, default: '' },
          whatToLearn: { type: String, default: '' },
          impactOnEligibility: { type: String, default: '' },
          impactOnReadiness: { type: String, default: '' },
          learningSequence: { type: String, default: '' },
          suggestedSequence: { type: String, default: '' },
          expectedOutcome: { type: String, default: '' },
        },
      ],
      suggestedProjects: [
        {
          title: { type: String, default: '' },
          shortDescription: { type: String, default: '' },
          description: { type: String, default: '' },
          problemSolved: { type: String, default: '' },
          mainFeatures: [{ type: String }],
          implementationApproach: { type: String, default: '' },
          technologiesRequired: [{ type: String }],
          skillsDemonstrated: [{ type: String }],
          skillsDeveloped: { type: String, default: '' },
          relevance: { type: String, default: '' },
          additionalSkillsDeveloped: { type: String, default: '' },
          difficulty: { type: String, default: 'Intermediate' },
          expectedPortfolioOutcome: { type: String, default: '' },
        },
      ],
      learningResources: [
        {
          skill: { type: String, default: '' },
          title: { type: String, default: '' },
          provider: { type: String, default: '' },
          url: { type: String, default: '' },
          shortOutcome: { type: String, default: '' },
          whatCandidateWillLearn: { type: String, default: '' },
          whyRecommended: { type: String, default: '' },
          whyAddressesGap: { type: String, default: '' },
          gapAddressed: { type: String, default: '' },
          expectedOutcome: { type: String, default: '' },
        },
      ],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Resume', resumeSchema);
