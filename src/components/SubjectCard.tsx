import { motion, AnimatePresence } from "framer-motion";
import { LucideIcon, ChevronDown, ChevronUp, ArrowRight } from "lucide-react";
import { CircularProgress } from "./CircularProgress";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";

export interface AssessmentBreakdown {
  test1: number;
  test2: number;
  quiz1: number;
  quiz2: number;
  midterm: number;
  final: number;
  extras: number;
}

interface SubjectCardProps {
  subject: string;
  breakdown: AssessmentBreakdown;
  icon: LucideIcon;
  delay?: number;
}

const assessmentLabels: Record<keyof AssessmentBreakdown, { label: string; max: number }> = {
  test1: { label: "Test 1", max: 15 },
  test2: { label: "Test 2", max: 15 },
  quiz1: { label: "Quiz 1", max: 10 },
  quiz2: { label: "Quiz 2", max: 10 },
  midterm: { label: "Midterm", max: 20 },
  final: { label: "Final", max: 25 },
  extras: { label: "Extras", max: 5 },
};

export const SubjectCard = ({ subject, breakdown, icon: Icon, delay = 0, studentData }: SubjectCardProps & { studentData: any }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();

  const handleCardClick = () => {
    if (['Mathematics', 'History'].includes(subject)) {
      return; // Prevent interaction with blurred cards
    }
    navigate('/subject-details', { 
      state: { 
        subject, 
        breakdown,
        studentData
      } 
    });
  };
  
  const totalScore = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const maxTotal = Object.values(assessmentLabels).reduce((a, b) => a + b.max, 0);
  const percentage = Math.round((totalScore / maxTotal) * 100);

  const getGrade = (pct: number) => {
    if (pct >= 90) return "A+";
    if (pct >= 80) return "A";
    if (pct >= 70) return "B";
    if (pct >= 60) return "C";
    if (pct >= 50) return "D";
    return "F";
  };

  const getScoreColor = (score: number, max: number) => {
    const pct = (score / max) * 100;
    if (pct >= 70) return "text-success";
    if (pct >= 50) return "text-warning";
    return "text-destructive";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`glass-card overflow-hidden transition-all duration-300 group ${
        !['English'].includes(subject) ? 'opacity-50 filter blur-sm' : 'hover:border-primary/30 cursor-pointer hover:shadow-md'
      }`}
      onClick={handleCardClick}
    >
      {/* Header with Logo */}
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center p-1.5">
              <img src={logo} alt="School Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{subject}</h3>
              <p className="text-sm text-muted-foreground">Grade: {getGrade(percentage)}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-foreground">{totalScore}</p>
            <p className="text-xs text-muted-foreground">/ {maxTotal}</p>
          </div>
        </div>

        <div className="flex justify-center mb-4">
          <CircularProgress value={percentage} max={100} label="Overall %" size={100} />
        </div>

        {/* Click to expand hint */}
        {!['Mathematics', 'History'].includes(subject) && (
          <div className="flex items-center justify-center gap-2 text-sm text-primary font-medium">
            <span>View detailed report</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Expandable Details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t border-border"
          >
            <div className="px-6 py-4 space-y-3 bg-secondary/30">
              <h4 className="text-sm font-medium text-foreground mb-3">Assessment Breakdown</h4>
              {(Object.entries(breakdown) as [keyof AssessmentBreakdown, number][]).map(([key, score], index) => {
                const { label, max } = assessmentLabels[key];
                const pct = (score / max) * 100;
                
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * index }}
                    className="space-y-1"
                  >
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{label}</span>
                      <span className={`font-medium ${getScoreColor(score, max)}`}>
                        {score} / {max}
                      </span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: 0.05 * index }}
                        className={`h-full rounded-full ${
                          pct >= 70 ? "bg-success" : pct >= 50 ? "bg-warning" : "bg-destructive"
                        }`}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
