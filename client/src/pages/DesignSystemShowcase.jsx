import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Sun,
  Moon,
  Layers,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Users,
  Briefcase,
  TrendingUp,
  Award,
  Download,
  Calendar,
  Search,
  ArrowRight,
  FileText,
  UploadCloud,
  Check,
  Eye,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/ui/Toast';

// Component imports
import Button from '../components/ui/Button';
import Card, { CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Input, { Textarea } from '../components/ui/Input';
import Select from '../components/ui/Select';
import StatCard from '../components/ui/StatCard';
import Modal from '../components/ui/Modal';
import Tabs from '../components/ui/Tabs';
import ProgressBar from '../components/ui/ProgressBar';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import EmptyState from '../components/ui/EmptyState';
import FileUpload from '../components/ui/FileUpload';

// Navigation layout components
import Navbar from '../components/navigation/Navbar';
import Sidebar from '../components/navigation/Sidebar';
import DashboardHeader from '../components/navigation/DashboardHeader';
import Footer from '../components/navigation/Footer';

export const DesignSystemShowcase = () => {
  const { theme, toggleTheme, isDark } = useTheme();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('colors');
  const [activePortalRole, setActivePortalRole] = useState('candidate');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sampleProgress, setSampleProgress] = useState(78);

  const colorsPalette = [
    { name: 'Primary Background', hex: '#F8FAFF', use: 'Main platform backdrop', bg: 'bg-[#F8FAFF]', border: 'border-[#E5EAF2]' },
    { name: 'Secondary Background', hex: '#F1F5FF', use: 'Section division & cards', bg: 'bg-[#F1F5FF]', border: 'border-[#E5EAF2]' },
    { name: 'Main Surface', hex: '#FFFFFF', use: 'Cards, Modals, Tables', bg: 'bg-[#FFFFFF]', border: 'border-[#E5EAF2]' },
    { name: 'Primary Purple', hex: '#7047F5', use: 'Primary actions, active states', bg: 'bg-[#7047F5]', text: 'text-white' },
    { name: 'Deep Purple', hex: '#5935D5', use: 'Hover states & accents', bg: 'bg-[#5935D5]', text: 'text-white' },
    { name: 'Secondary Purple', hex: '#8B6CF6', use: 'Gradients & secondary badges', bg: 'bg-[#8B6CF6]', text: 'text-white' },
    { name: 'Soft Purple', hex: '#EEE9FF', use: 'Selected nav & subtle fills', bg: 'bg-[#EEE9FF]', text: 'text-[#7047F5]' },
    { name: 'Light Blue', hex: '#EAF1FF', use: 'Section headers & highlights', bg: 'bg-[#EAF1FF]', text: 'text-[#111827]' },
    { name: 'Icy Blue', hex: '#DCE9FF', use: 'Atmospheric hero gradients', bg: 'bg-[#DCE9FF]', text: 'text-[#111827]' },
    { name: 'Primary Text', hex: '#111827', use: 'Headings & primary copy', bg: 'bg-[#111827]', text: 'text-white' },
    { name: 'Secondary Text', hex: '#475569', use: 'Descriptions & secondary copy', bg: 'bg-[#475569]', text: 'text-white' },
    { name: 'Muted Text', hex: '#64748B', use: 'Metadata, timestamps, subtext', bg: 'bg-[#64748B]', text: 'text-white' },
    { name: 'Default Border', hex: '#E5EAF2', use: 'Component & table borders', bg: 'bg-[#E5EAF2]', text: 'text-[#111827]' },
    { name: 'Purple Border', hex: '#D8CCFF', use: 'Active & highlighted borders', bg: 'bg-[#D8CCFF]', text: 'text-[#7047F5]' },
    { name: 'Success Green', hex: '#16A36A', use: 'Hired, match verified, passed', bg: 'bg-[#16A36A]', text: 'text-white' },
    { name: 'Warning Orange', hex: '#E9A23B', use: 'Skill gaps, pending reviews', bg: 'bg-[#E9A23B]', text: 'text-white' },
    { name: 'Error Crimson', hex: '#DC5353', use: 'Rejections, critical errors', bg: 'bg-[#DC5353]', text: 'text-white' },
    { name: 'Information Blue', hex: '#4388E8', use: 'Updates, interviews scheduled', bg: 'bg-[#4388E8]', text: 'text-white' },
  ];

  const sampleCandidates = [
    { name: 'Alex Rivera', role: 'Senior React Engineer', match: 94, status: 'Interview Scheduled', statusVariant: 'info', experience: '4.5 yrs' },
    { name: 'Priya Sharma', role: 'Cloud Platform Architect', match: 88, status: 'Hired & Onboarding', statusVariant: 'success', experience: '5.2 yrs' },
    { name: 'Kavita Deshmukh', role: 'Full-Stack Developer', match: 76, status: 'Under Review', statusVariant: 'purple', experience: '3.0 yrs' },
    { name: 'Vikram Mehta', role: 'Staff Systems Lead', match: 62, status: 'Needs Preparation', statusVariant: 'warning', experience: '6.0 yrs' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFF] dark:bg-[#0B0F19] transition-colors duration-200">
      {/* Global Navbar */}
      <Navbar />

      {/* Hero Atmosphere Section with Dotted Grid */}
      <section className="relative overflow-hidden pt-14 pb-16 bg-hero-atmosphere border-b border-[#E5EAF2] dark:border-[#252F47]">
        {/* Subtle selective dotted pattern overlay */}
        <div className="absolute inset-0 bg-dotted-pattern pointer-events-none opacity-70"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 dark:bg-[#161B2E]/90 border border-[#D8CCFF] dark:border-[#7047F5]/40 shadow-subtle text-[13px] font-bold text-[#7047F5] dark:text-[#8B6CF6]">
              <Sparkles className="w-4 h-4" />
              <span>Talentflow Enterprise Design System</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold text-[#111827] dark:text-white tracking-tight leading-[1.15]">
              Commercial SaaS <span className="gradient-text-purple">Visual Theme</span> & Components
            </h1>

            <p className="text-lg sm:text-[19px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Combining soft icy-blue atmosphere, clean white surfaces, vibrant purple highlights, Manrope typography, and fluid responsive interactions across Candidates, Recruiters & Employees.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => {
                  addToast({
                    title: 'Design System Verified',
                    message: 'Theme tokens, fonts, and responsive components are loaded!',
                    type: 'success',
                  });
                }}
                leftIcon={<CheckCircle2 className="w-5 h-5" />}
              >
                Trigger Interactive Toast
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={toggleTheme}
                leftIcon={isDark ? <Sun className="w-5 h-5 text-[#E9A23B]" /> : <Moon className="w-5 h-5 text-[#7047F5]" />}
              >
                Switch to {isDark ? 'Light' : 'Dark'} Theme
              </Button>

              <Button
                variant="soft"
                size="lg"
                onClick={() => setIsModalOpen(true)}
                leftIcon={<Eye className="w-5 h-5" />}
              >
                Preview Modal Dialog
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Showcase */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Navigation Tabs for Categories */}
        <div className="flex justify-start sm:justify-center overflow-x-auto pb-2">
          <Tabs
            tabs={[
              { id: 'colors', label: '1. Global Colours', icon: <Layers /> },
              { id: 'typography', label: '2. Typography Scale', icon: <FileText /> },
              { id: 'components', label: '3. UI Components', icon: <Sparkles /> },
              { id: 'dashboard', label: '4. Dashboard System', icon: <Briefcase /> },
            ]}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
        </div>

        {/* 1. GLOBAL COLOUR SYSTEM */}
        {activeTab === 'colors' && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-[28px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                1. Global Colour Palette
              </h2>
              <p className="mt-1 text-[15px] text-[#475569] dark:text-[#94A3B8]">
                Consistent palette matching the design guidelines: dominant white surfaces, soft icy-blue separation, and purple interactive highlights.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {colorsPalette.map((col) => (
                <div
                  key={col.name}
                  className="bg-white dark:bg-[#161B2E] border border-[#E5EAF2] dark:border-[#252F47] rounded-2xl p-3.5 shadow-card hover:shadow-card-hover transition-all duration-200"
                >
                  <div
                    className={`h-16 w-full rounded-xl mb-3 flex items-center justify-center font-bold text-[13px] border ${col.border || 'border-transparent'} ${col.bg} ${col.text || 'text-slate-800'}`}
                  >
                    {col.hex}
                  </div>
                  <h4 className="text-[14px] font-bold text-[#111827] dark:text-[#F8FAFC] truncate">
                    {col.name}
                  </h4>
                  <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5 truncate">
                    {col.use}
                  </p>
                </div>
              ))}
            </div>

            {/* Atmosphere & Gradients Showcase */}
            <div className="pt-6">
              <h3 className="text-[22px] font-bold text-[#111827] dark:text-[#F8FAFC] mb-4">
                Atmospheric Gradients & Dotted Patterns
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="rounded-card p-6 bg-hero-atmosphere bg-dotted-pattern border border-[#DCE9FF] dark:border-[#252F47] shadow-card">
                  <Badge variant="purple" size="sm" className="mb-3">Selective Dotted Grid</Badge>
                  <h4 className="text-[17px] font-bold text-[#111827] dark:text-white">Hero Atmosphere</h4>
                  <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] mt-1">
                    Light blue into soft lavender with subtle 24px dotted grid overlay.
                  </p>
                </div>

                <div className="rounded-card p-6 glass-panel shadow-card">
                  <Badge variant="info" size="sm" className="mb-3">Glass Panel (14px Blur)</Badge>
                  <h4 className="text-[17px] font-bold text-[#111827] dark:text-white">Clean Glassmorphism</h4>
                  <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] mt-1">
                    Subtle translucent white backdrop without sacrificing contrast or legibility.
                  </p>
                </div>

                <div className="rounded-card p-6 bg-gradient-to-tr from-[#7047F5] to-[#8B6CF6] text-white shadow-purple-glow">
                  <Badge variant="neutral" size="sm" className="mb-3 bg-white/20 text-white border-white/30">Vibrant Brand Gradient</Badge>
                  <h4 className="text-[17px] font-bold text-white">Interactive Purple Glow</h4>
                  <p className="text-[13.5px] text-white/90 mt-1">
                    High-impact CTA states, featured statistics, and promotion badges.
                  </p>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* 2. TYPOGRAPHY SYSTEM */}
        {activeTab === 'typography' && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-[28px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                2. Desktop Typography Hierarchy (Manrope)
              </h2>
              <p className="mt-1 text-[15px] text-[#475569] dark:text-[#94A3B8]">
                Strict adherence to the requested typography scale with optimal line heights, avoiding compressed labels or tiny unreadable text.
              </p>
            </div>

            <div className="bg-white dark:bg-[#161B2E] border border-[#E5EAF2] dark:border-[#252F47] rounded-card divide-y divide-[#E5EAF2] dark:divide-[#252F47] shadow-card">
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#7047F5] dark:text-[#8B6CF6]">
                    Landing Hero Heading • 54–68px • Bold 700
                  </span>
                  <h1 className="text-4xl md:text-5xl font-extrabold text-[#111827] dark:text-white mt-1">
                    Connecting Talent. Creating Opportunities.
                  </h1>
                </div>
                <Badge variant="purple">Hero Title</Badge>
              </div>

              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Main Page Heading • 34–42px • Bold 700
                  </span>
                  <h2 className="text-3xl font-bold text-[#111827] dark:text-white mt-1">
                    AI-Powered Talent Management & Career Growth
                  </h2>
                </div>
                <Badge variant="neutral">Page Heading</Badge>
              </div>

              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Section Heading • 26–32px • Semibold 600
                  </span>
                  <h3 className="text-2xl font-bold text-[#111827] dark:text-white mt-1">
                    Interactive Candidate Pipeline & Evaluation Scorecards
                  </h3>
                </div>
                <Badge variant="neutral">Section Title</Badge>
              </div>

              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Card Heading • 18–21px • Semibold 600
                  </span>
                  <h4 className="text-lg font-semibold text-[#111827] dark:text-white mt-1">
                    Senior Full-Stack Engineer — 94% Match Verified
                  </h4>
                </div>
                <Badge variant="neutral">Card Heading</Badge>
              </div>

              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Body Text • 15–17px • Regular 400
                  </span>
                  <p className="text-[16px] text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-2xl mt-1">
                    Talentflow seamlessly unifies Candidates discovering jobs, Recruiters publishing roles and evaluating candidates, and Employees developing personalized skills via AI-guided learning paths.
                  </p>
                </div>
                <Badge variant="neutral">Body Text</Badge>
              </div>

              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Secondary Text & Metadata • 13–14px • Medium 500
                  </span>
                  <p className="text-[13.5px] text-[#64748B] dark:text-[#94A3B8] mt-1">
                    Posted 2 hours ago • Bengaluru, Karnataka (Hybrid) • INR 18,00,000 – 26,00,000
                  </p>
                </div>
                <Badge variant="neutral">Metadata</Badge>
              </div>
            </div>
          </motion.section>
        )}

        {/* 3. REUSABLE UI COMPONENTS */}
        {activeTab === 'components' && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-12"
          >
            <div>
              <h2 className="text-[28px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                3. Component Design System
              </h2>
              <p className="mt-1 text-[15px] text-[#475569] dark:text-[#94A3B8]">
                Production-grade buttons, inputs, file uploaders, cards, badges, and progress meters.
              </p>
            </div>

            {/* Buttons Showcase */}
            <Card>
              <CardHeader>
                <CardTitle>Buttons & Interactive Controls</CardTitle>
                <CardDescription>
                  10–12px border radius, subtle purple hover elevation, and responsive sizing.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary">Primary Button</Button>
                  <Button variant="secondary">Secondary Button</Button>
                  <Button variant="soft">Soft Purple</Button>
                  <Button variant="outline">Outline Purple</Button>
                  <Button variant="ghost">Ghost Button</Button>
                  <Button variant="danger">Danger Action</Button>
                  <Button variant="primary" isLoading>Loading...</Button>
                  <Button variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    With Icon
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Badges Showcase */}
            <Card>
              <CardHeader>
                <CardTitle>Status Badges</CardTitle>
                <CardDescription>Clear color-coded semantic pills for talent stages and verification status.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="purple" dot>AI Match 92%</Badge>
                  <Badge variant="success" dot>Hired & Onboarding</Badge>
                  <Badge variant="warning" dot>Skill Gap: Docker</Badge>
                  <Badge variant="error" dot>Application Rejected</Badge>
                  <Badge variant="info" dot>Interview Scheduled</Badge>
                  <Badge variant="neutral">Hybrid • Bengaluru</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Form Inputs Showcase */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Form Inputs & Selectors</CardTitle>
                  <CardDescription>11px border radius with clear labels and accessible focus rings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Job Title or Position"
                    placeholder="e.g. Senior Full-Stack Engineer"
                    leftIcon={<Briefcase className="w-4 h-4" />}
                  />
                  <Select
                    label="Target Work Mode"
                    options={[
                      { value: 'hybrid', label: 'Hybrid (Bengaluru Tech Hub)' },
                      { value: 'remote', label: '100% Remote (India)' },
                      { value: 'onsite', label: 'Onsite Office' },
                    ]}
                  />
                  <Input
                    label="Salary Range (INR)"
                    placeholder="e.g. 18,00,000 - 26,00,000"
                    helperText="Specify annual gross package in INR"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>File Upload Dropzone</CardTitle>
                  <CardDescription>Drag and drop PDF/DOCX resumes for instant parsing.</CardDescription>
                </CardHeader>
                <CardContent>
                  <FileUpload
                    label="Candidate Resume Upload"
                    onFileSelect={(file) => {
                      if (file) {
                        addToast({
                          title: 'File Uploaded',
                          message: `Parsed: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
                          type: 'success',
                        });
                      }
                    }}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Progress Meters & Sliders */}
            <Card>
              <CardHeader>
                <CardTitle>Skill Mastery & Readiness Indicators</CardTitle>
                <CardDescription>Animated multi-tone progress meters.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <ProgressBar
                  label="Candidate Overall Job Fit (Senior Full-Stack)"
                  progress={sampleProgress}
                  color="purple"
                />
                <ProgressBar
                  label="Employee Cloud Architecture Learning Path Progress"
                  progress={60}
                  color="info"
                />
                <ProgressBar
                  label="Onboarding Checklist Completion"
                  progress={100}
                  color="success"
                />
              </CardContent>
            </Card>

            {/* Interactive Table Showcase */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-[20px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                    Interactive Data Table
                  </h3>
                  <p className="text-[14px] text-[#64748B] dark:text-[#94A3B8]">
                    Clean rows, hover state, and readable spacing.
                  </p>
                </div>
                <Button variant="secondary" size="sm" leftIcon={<Download className="w-4 h-4" />}>
                  Export CSV
                </Button>
              </div>

              <Table>
                <TableHeader>
                  <tr>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Target Position</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>AI Match</TableHead>
                    <TableHead>Pipeline Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </tr>
                </TableHeader>
                <TableBody>
                  {sampleCandidates.map((c) => (
                    <TableRow key={c.name}>
                      <TableCell className="font-bold flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-[#EEE9FF] dark:bg-[#7047F5]/30 text-[#7047F5] dark:text-[#8B6CF6] flex items-center justify-center font-bold text-xs">
                          {c.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span>{c.name}</span>
                      </TableCell>
                      <TableCell className="text-[#475569] dark:text-[#94A3B8]">{c.role}</TableCell>
                      <TableCell>{c.experience}</TableCell>
                      <TableCell>
                        <span className="font-bold text-[#7047F5] dark:text-[#8B6CF6]">{c.match}%</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={c.statusVariant} size="sm" dot>
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </motion.section>
        )}

        {/* 4. DASHBOARD SYSTEM SHOWCASE */}
        {activeTab === 'dashboard' && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-[28px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                  4. Interconnected Dashboard Architecture
                </h2>
                <p className="mt-1 text-[15px] text-[#475569] dark:text-[#94A3B8]">
                  Unified design language supporting Candidate, Recruiter, and Employee consoles.
                </p>
              </div>

              {/* Portal Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-bold text-[#64748B] dark:text-[#94A3B8]">Role Preview:</span>
                <Tabs
                  tabs={[
                    { id: 'candidate', label: 'Candidate' },
                    { id: 'recruiter', label: 'Recruiter' },
                    { id: 'employee', label: 'Employee' },
                  ]}
                  activeTab={activePortalRole}
                  onChange={setActivePortalRole}
                />
              </div>
            </div>

            {/* Stat Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                title="Active Job Vacancies"
                value="24"
                change="+12%"
                trend="up"
                timeframe="vs last month"
                icon={<Briefcase className="w-5 h-5" />}
              />
              <StatCard
                title="Candidate Applications"
                value="142"
                change="+28%"
                trend="up"
                timeframe="high volume"
                icon={<Users className="w-5 h-5 text-[#4388E8]" />}
                iconBg="bg-[#EDF4FD] dark:bg-[#4388E8]/20"
              />
              <StatCard
                title="Interviews Conducted"
                value="18"
                change="+4"
                trend="up"
                timeframe="this week"
                icon={<Calendar className="w-5 h-5 text-[#16A36A]" />}
                iconBg="bg-[#E6F8F0] dark:bg-[#16A36A]/20"
              />
              <StatCard
                title="AI Resume Match Rate"
                value="86%"
                change="+5.2%"
                trend="up"
                timeframe="accuracy benchmark"
                icon={<Sparkles className="w-5 h-5 text-[#7047F5]" />}
              />
            </div>

            {/* Live Dashboard Shell Preview */}
            <div className="rounded-card border border-[#E5EAF2] dark:border-[#252F47] overflow-hidden bg-white dark:bg-[#161B2E] shadow-elevated">
              <DashboardHeader
                title={`${activePortalRole.charAt(0).toUpperCase() + activePortalRole.slice(1)} Workspace`}
                breadcrumbs={['Talentflow', activePortalRole.toUpperCase(), 'Overview']}
              />

              <div className="flex min-h-[460px]">
                {/* Embedded Sidebar Preview */}
                <div className="hidden md:block">
                  <Sidebar role={activePortalRole} />
                </div>

                {/* Dashboard Main Content Preview */}
                <div className="flex-1 p-6 md:p-8 bg-[#F8FAFF] dark:bg-[#0B0F19] space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161B2E] p-6 rounded-card border border-[#E5EAF2] dark:border-[#252F47] shadow-card">
                    <div>
                      <Badge variant="purple" size="sm" dot className="mb-2">
                        Active Workspace: {activePortalRole.toUpperCase()}
                      </Badge>
                      <h3 className="text-xl font-bold text-[#111827] dark:text-white">
                        Welcome to Talentflow {activePortalRole === 'candidate' ? 'Career Center' : activePortalRole === 'recruiter' ? 'Talent Acquisition Console' : 'Employee Growth Hub'}
                      </h3>
                      <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] mt-1 max-w-xl">
                        {activePortalRole === 'candidate'
                          ? 'Discover curated jobs in Bengaluru, run Gemini AI resume analysis, and track application milestones.'
                          : activePortalRole === 'recruiter'
                          ? 'Publish open positions, review candidate matches with AI scores, and transition hired talent to onboarding.'
                          : 'Explore internal engineering gigs, enroll in containerized microservices paths, and simulate career progression.'}
                      </p>
                    </div>

                    <Button variant="primary" size="md">
                      {activePortalRole === 'candidate' ? 'Analyze My Resume' : activePortalRole === 'recruiter' ? 'Create New Position' : 'Explore Learning Paths'}
                    </Button>
                  </div>

                  {/* Sample Content Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Recent Milestones & Activity</CardTitle>
                        <CardDescription>Live real-time feed updates</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3 text-[13.5px]">
                          <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#111827]">
                            <div className="w-2.5 h-2.5 rounded-full bg-[#16A36A]"></div>
                            <span className="font-semibold text-[#111827] dark:text-white">Priya Sharma accepted Senior Platform Engineer offer</span>
                          </div>
                          <div className="flex items-center space-x-3 p-3 rounded-xl bg-[#F8FAFF] dark:bg-[#111827]">
                            <div className="w-2.5 h-2.5 rounded-full bg-[#7047F5]"></div>
                            <span className="font-semibold text-[#111827] dark:text-white">Alex Rivera completed Technical Architecture round</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Recommended Quick Actions</CardTitle>
                        <CardDescription>One-click streamlined workflows</CardDescription>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-2.5">
                        <Button variant="secondary" className="justify-start" leftIcon={<Search className="w-4 h-4 text-[#7047F5]" />}>
                          Find Bangalore Tech Vacancies
                        </Button>
                        <Button variant="secondary" className="justify-start" leftIcon={<Sparkles className="w-4 h-4 text-[#7047F5]" />}>
                          Simulate What-If Career Progression
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </main>

      {/* Reusable Modal Dialog Preview */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Candidate Profile & AI Fit Report"
        description="Detailed competency breakdown and skill match verification."
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setIsModalOpen(false);
                addToast({
                  title: 'Interview Invite Dispatched',
                  message: 'Alex Rivera has been notified via Socket.io!',
                  type: 'success',
                });
              }}
            >
              Schedule Interview
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#EEE9FF] dark:bg-[#7047F5]/20 border border-[#D8CCFF] dark:border-[#7047F5]/40 flex items-center justify-between">
            <div>
              <p className="text-[12px] font-bold text-[#7047F5] dark:text-[#8B6CF6] uppercase tracking-wider">Overall AI Match Score</p>
              <h4 className="text-2xl font-extrabold text-[#7047F5] dark:text-white">94% — Highly Qualified</h4>
            </div>
            <Badge variant="purple" size="lg">Ready to Lead</Badge>
          </div>

          <div className="space-y-2">
            <h5 className="text-[14px] font-bold text-[#111827] dark:text-white">Verified Matched Competencies</h5>
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">React 18</Badge>
              <Badge variant="success">Node.js</Badge>
              <Badge variant="success">TypeScript</Badge>
              <Badge variant="success">MongoDB</Badge>
              <Badge variant="success">REST APIs</Badge>
              <Badge variant="success">Docker</Badge>
            </div>
          </div>

          <div className="space-y-2">
            <h5 className="text-[14px] font-bold text-[#111827] dark:text-white">Growth & Skill Gaps</h5>
            <div className="flex flex-wrap gap-2">
              <Badge variant="warning">Kubernetes Service Mesh</Badge>
              <Badge variant="warning">Kafka Event Streaming</Badge>
            </div>
          </div>
        </div>
      </Modal>

      {/* Global Footer */}
      <Footer />
    </div>
  );
};

export default DesignSystemShowcase;
