import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { 
  LogOut, 
  Calculator, 
  BookOpen, 
  Clock, 
  Download,
  TrendingUp,
  Award,
  Calendar,
  Languages,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubjectCard, AssessmentBreakdown } from "@/components/SubjectCard";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

interface StudentData {
  admission_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  password: string;
  phone: string;
  math_test1?: number;
  math_test2?: number;
  math_quiz1?: number;
  math_quiz2?: number;
  math_midterm?: number;
  math_final?: number;
  math_extras?: number;
  history_test1?: number;
  history_test2?: number;
  history_quiz1?: number;
  history_quiz2?: number;
  history_midterm?: number;
  history_final?: number;
  history_extras?: number;
  english_test1?: number;
  english_test2?: number;
  english_quiz1?: number;
  english_quiz2?: number;
  english_midterm?: number;
  english_final?: number;
  english_extras?: number;
}

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [studentData, setStudentData] = useState<StudentData | null>(() => {
    // Try to get student data from location state first
    if (location.state?.studentData) {
      localStorage.setItem('studentData', JSON.stringify(location.state.studentData));
      return location.state.studentData as StudentData;
    }
    // If not in location state, try to get from localStorage
    const savedData = localStorage.getItem('studentData');
    return savedData ? JSON.parse(savedData) : null;
  });

  useEffect(() => {
    if (!studentData) {
      navigate("/");
    }
  }, [studentData, navigate]);

  // Debug log
  useEffect(() => {
    console.log('Student data:', studentData);
  }, [studentData]);

  if (!studentData) {
    return null;
  }

  // Use first_name if available, otherwise fall back to full_name or 'Student'
  const displayName = studentData.first_name || 
                     studentData.full_name?.split(' ')[0] || 
                     'Student';

  // Build breakdown from student data
  const mathBreakdown: AssessmentBreakdown = {
    test1: studentData.math_test1 ?? 0,
    test2: studentData.math_test2 ?? 0,
    quiz1: studentData.math_quiz1 ?? 0,
    quiz2: studentData.math_quiz2 ?? 0,
    midterm: studentData.math_midterm ?? 0,
    final: studentData.math_final ?? 0,
    extras: studentData.math_extras ?? 0,
  };

  const historyBreakdown: AssessmentBreakdown = {
    test1: studentData.history_test1 ?? 0,
    test2: studentData.history_test2 ?? 0,
    quiz1: studentData.history_quiz1 ?? 0,
    quiz2: studentData.history_quiz2 ?? 0,
    midterm: studentData.history_midterm ?? 0,
    final: studentData.history_final ?? 0,
    extras: studentData.history_extras ?? 0,
  };

  const englishBreakdown: AssessmentBreakdown = {
    test1: studentData.english_test1 ?? 0,
    test2: studentData.english_test2 ?? 0,
    quiz1: studentData.english_quiz1 ?? 0,
    quiz2: studentData.english_quiz2 ?? 0,
    midterm: studentData.english_midterm ?? 0,
    final: studentData.english_final ?? 0,
    extras: studentData.english_extras ?? 0,
  };
  
  // Calculate totals
  const getSubjectTotal = (breakdown: AssessmentBreakdown) => 
    Object.values(breakdown).reduce((a, b) => a + b, 0);
  
  const mathTotal = getSubjectTotal(mathBreakdown);
  const historyTotal = getSubjectTotal(historyBreakdown);
  const englishTotal = getSubjectTotal(englishBreakdown);
  const averageScore = Math.round((mathTotal + historyTotal + englishTotal) / 3);

  const handleDownloadOfficial = () => {
    toast.success("Official Transcript Downloaded", {
      description: "Your certified official transcript has been saved.",
    });
  };

  const handleDownloadDetailed = () => {
    toast.success("Detailed Report Downloaded", {
      description: "Your detailed assessment breakdown has been saved.",
    });
  };

  const handleLogout = () => {
    toast.info("Logged out successfully");
    navigate("/");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-background"
    >
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white shadow-md flex items-center justify-center p-1">
                <img src={logo} alt="School Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">Results Portal</h1>
                <p className="text-sm text-muted-foreground">{studentData.admission_id}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Welcome back, <span className="text-gradient">{displayName}</span>
          </h2>
          <p className="text-muted-foreground flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Academic Year 2025-2026 • Semester 1
          </p>
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
        >
          <div className="glass-card p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Average Score</p>
              <p className="text-2xl font-bold text-foreground">{averageScore} / 100</p>
            </div>
          </div>
          <div className="glass-card p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-success/10">
              <Award className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Class Rank</p>
              <p className="text-lg font-medium text-muted-foreground">Not yet calculated</p>
            </div>
          </div>
        </motion.div>

        {/* Subject Results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <h3 className="text-xl font-semibold text-foreground mb-2 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Subject Results
          </h3>
          <p className="text-sm text-muted-foreground mb-4">Click on a subject to view detailed assessment breakdown</p>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <SubjectCard
              subject="English"
              breakdown={englishBreakdown}
              icon={Languages}
              delay={0.4}
              studentData={studentData}
            />
            <SubjectCard
              subject="Mathematics"
              breakdown={mathBreakdown}
              icon={Calculator}
              delay={0.5}
              studentData={studentData}
            />
            <SubjectCard
              subject="History"
              breakdown={historyBreakdown}
              icon={BookOpen}
              delay={0.6}
              studentData={studentData}
            />
          </div>
        </motion.div>

        {/* Download Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {/* Official Transcript */}
          <div className="glass-card p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-1">
                  Official Transcript
                </h3>
                <p className="text-sm text-muted-foreground">
                  Certified academic record with official grades and seal
                </p>
              </div>
            </div>
            <Button
              onClick={handleDownloadOfficial}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-12 rounded-xl animate-pulse-glow"
            >
              <Download className="w-5 h-5 mr-2" />
              Download Official Transcript
            </Button>
          </div>

          {/* Detailed Breakdown */}
          <div className="glass-card p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 rounded-xl bg-secondary">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-1">
                  Detailed Breakdown Report
                </h3>
                <p className="text-sm text-muted-foreground">
                  Complete assessment details with all test and quiz scores
                </p>
              </div>
            </div>
            <Button
              onClick={handleDownloadDetailed}
              variant="outline"
              className="w-full border-border font-medium h-12 rounded-xl hover:bg-secondary"
            >
              <Download className="w-5 h-5 mr-2" />
              Download Detailed Report
            </Button>
          </div>
        </motion.div>
      </main>
    </motion.div>
  );
};

export default Dashboard;
