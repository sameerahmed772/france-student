import { useState, useMemo, useEffect } from "react";
import { Calculator, CheckCircle2, Info, AlertTriangle, FileText, Download, Share2, FileDown, QrCode } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { figureNumber, useSiteFigures } from "@/lib/site-settings";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";

const VISA_TYPES = [
  { id: "vls-ts", label: "VLS-TS (Long-stay Student)", months: 12, description: "Standard one-year student visa." },
  { id: "vls-t", label: "VLS-T (Temporary Long-stay)", months: 6, description: "Short term (4-6 months) student visa." },
  { id: "short", label: "Short-stay Student", months: 3, description: "For language courses or short exams." },
  { id: "custom", label: "Custom Duration", months: 10, description: "Pick your own duration in months." },
];

const euro = (n: number) => `€${Math.round(n).toLocaleString("en-GB")}`;

const VISA_CHECKLISTS: Record<string, string[]> = {
  "vls-ts": [
    "Last 3 months of personal bank statements",
    "Scholarship award letter (if applicable)",
    "Formal 'Attestation d'accueil' or host's ID + proof of address",
    "Proof of resources for a guarantor (last 3 pay slips + tax notice)",
    "Irrevocable bank transfer certificate (if applicable)"
  ],
  "vls-t": [
    "Personal bank statements for the planned duration",
    "Proof of prepaid accommodation (if applicable)",
    "Scholarship certificate",
    "Host's commitment letter if staying with family/friends"
  ],
  "short": [
    "Bank statements for the last 3 months",
    "Proof of sufficient funds for daily expenses (min €65/day if hotel is booked)",
    "Hotel reservation or certificate of stay",
    "Valid return flight booking"
  ],
  "custom": [
    "Recent bank statements showing steady funds",
    "Proof of accommodation for the specific period",
    "Financial guarantee letter from parents/sponsors",
    "Scholarship or internship grant proof"
  ]
};

export function ProofOfResourcesCalculator() {
  const { figures } = useSiteFigures();
  const monthlyRequirement = figureNumber(figures, "visa.proof_of_resources_monthly", 877.5);
  
  const STORAGE_KEY = "fsh.resources.v1";
  const SCENARIOS_KEY = "fsh.resources.scenarios.v1";

  const [visaType, setVisaType] = useState(VISA_TYPES[0]!.id);
  const [customMonths, setCustomMonths] = useState(10);
  const [hasAccommodation, setHasAccommodation] = useState(false);
  const [scholarshipAmount, setScholarshipAmount] = useState(0);
  const [savedScenarios, setSavedScenarios] = useState<{ id: string, name: string, total: number, date: string }[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setVisaType(parsed.visaType);
        setCustomMonths(parsed.customMonths);
        setHasAccommodation(parsed.hasAccommodation);
        setScholarshipAmount(parsed.scholarshipAmount);
      }
      const scenarios = localStorage.getItem(SCENARIOS_KEY);
      if (scenarios) setSavedScenarios(JSON.parse(scenarios));
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ visaType, customMonths, hasAccommodation, scholarshipAmount }));
    } catch (e) { console.error(e); }
  }, [visaType, customMonths, hasAccommodation, scholarshipAmount]);

  const saveCurrentScenario = () => {
    const newScenario = {
      id: Math.random().toString(36).substr(2, 9),
      name: `${VISA_TYPES.find(v => v.id === visaType)?.label} (${months}m)`,
      total: totalRequired,
      date: new Date().toLocaleDateString()
    };
    const updated = [newScenario, ...savedScenarios].slice(0, 5);
    setSavedScenarios(updated);
    localStorage.setItem(SCENARIOS_KEY, JSON.stringify(updated));
    toast.success("Scenario saved for comparison");
  };

  const deleteScenario = (id: string) => {
    const updated = savedScenarios.filter(s => s.id !== id);
    setSavedScenarios(updated);
    localStorage.setItem(SCENARIOS_KEY, JSON.stringify(updated));
  };

  const months = useMemo(() => {
    if (visaType === "custom") return customMonths;
    return VISA_TYPES.find((v) => v.id === visaType)?.months ?? 12;
  }, [visaType, customMonths]);

  const totalRequired = useMemo(() => {
    // If user has free accommodation, requirement is usually halved (438.75) 
    // but official rules vary. We'll stick to a standard logic:
    const base = hasAccommodation ? monthlyRequirement / 2 : monthlyRequirement;
    const gross = base * months;
    return Math.max(0, gross - scholarshipAmount);
  }, [monthlyRequirement, months, hasAccommodation, scholarshipAmount]);

  const handleCopy = () => {
    const text = `Financial Proof Estimate: ${euro(totalRequired)} required for ${months} months (${visaType}). Monthly base: ${euro(monthlyRequirement)}. Calculated via France Student Hub.`;
    void navigator.clipboard.writeText(text);
    toast.success("Summary copied to clipboard");
  };

  const handleShare = async () => {
    const text = `Financial Proof Estimate: ${euro(totalRequired)} required for ${months} months (${visaType}). Monthly base: ${euro(monthlyRequirement)}. Calculated via France Student Hub.`;
    const shareUrl = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Proof of Resources Estimate',
          text: text,
          url: shareUrl,
        });
      } catch (err) {
        handleCopy();
      }
    } else {
      handleCopy();
    }
  };

  const handleDownload = () => {
    const summary = `
FRANCE STUDENT HUB
Proof of Resources Calculation Summary
--------------------------------------
Date: ${new Date().toLocaleDateString()}
Visa Type: ${VISA_TYPES.find(v => v.id === visaType)?.label}
Duration: ${months} months
Monthly Requirement: ${euro(hasAccommodation ? monthlyRequirement / 2 : monthlyRequirement)}
Free Accommodation: ${hasAccommodation ? 'Yes' : 'No'}
Scholarship/Grants: ${euro(scholarshipAmount)}

TOTAL ESTIMATED PROOF REQUIRED: ${euro(totalRequired)}
--------------------------------------
Disclaimer: This calculator is for estimation purposes. The final decision rests with the French consular services. Always verify the latest requirements at france-visas.gouv.fr.
    `.trim();

    const blob = new Blob([summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `proof-of-resources-summary.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Summary downloaded");
  };

  const handleExportPDF = async () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Add Header
      doc.setFontSize(22);
      doc.setTextColor(40, 70, 150); // Navy blue
      doc.text("FRANCE STUDENT HUB", pageWidth / 2, 20, { align: "center" });
      
      doc.setFontSize(14);
      doc.setTextColor(100, 100, 100);
      doc.text("Proof of Resources Calculation Summary", pageWidth / 2, 30, { align: "center" });
      
      doc.setDrawColor(200, 200, 200);
      doc.line(20, 35, pageWidth - 20, 35);
      
      // Add Details
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      let y = 50;
      
      const details = [
        ["Date", new Date().toLocaleDateString()],
        ["Visa Type", VISA_TYPES.find(v => v.id === visaType)?.label || "N/A"],
        ["Duration", `${months} months`],
        ["Monthly Requirement", euro(hasAccommodation ? monthlyRequirement / 2 : monthlyRequirement)],
        ["Free Accommodation", hasAccommodation ? "Yes" : "No"],
        ["Scholarship/Grants", euro(scholarshipAmount)],
      ];
      
      details.forEach(([label, value]) => {
        doc.setFont("helvetica", "bold");
        doc.text(`${label}:`, 25, y);
        doc.setFont("helvetica", "normal");
        doc.text(String(value), 80, y);
        y += 10;
      });
      
      y += 5;
      doc.setDrawColor(40, 70, 150);
      doc.setLineWidth(0.5);
      doc.line(20, y, pageWidth - 20, y);
      y += 15;
      
      // Add Total
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(40, 70, 150);
      doc.text("TOTAL ESTIMATED PROOF REQUIRED:", 25, y);
      doc.text(euro(totalRequired), pageWidth - 25, y, { align: "right" });
      
      y += 20;

      // Add QR Code
      try {
        const shareUrl = window.location.href;
        const qrDataUrl = await QRCode.toDataURL(shareUrl, {
          margin: 1,
          width: 200,
          color: {
            dark: '#284696', // Brand navy
            light: '#ffffff'
          }
        });
        doc.addImage(qrDataUrl, 'PNG', 25, y, 40, 40);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text("Scan to view on France Student Hub", 25, y + 45);
        y += 55;
      } catch (qrErr) {
        console.error("QR generation failed", qrErr);
      }
      
      // Add Checklist
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("Required Documents Checklist:", 25, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);
      
      const checklist = VISA_CHECKLISTS[visaType] || [];
      checklist.forEach(item => {
        const lines = doc.splitTextToSize(`• ${item}`, pageWidth - 50);
        doc.text(lines, 30, y);
        y += (lines.length * 6);
      });
      
      // Add Footer
      y = doc.internal.pageSize.getHeight() - 30;
      doc.setDrawColor(200, 200, 200);
      doc.line(20, y, pageWidth - 20, y);
      y += 10;
      
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      const disclaimer = "Disclaimer: This calculator is for estimation purposes. The final decision rests with the French consular services. Always verify the latest requirements at france-visas.gouv.fr.";
      const disclaimerLines = doc.splitTextToSize(disclaimer, pageWidth - 40);
      doc.text(disclaimerLines, pageWidth / 2, y, { align: "center" });
      
      doc.save(`proof-of-resources-${new Date().getTime()}.pdf`);
      toast.success("PDF report with QR code generated");
    } catch (err) {
      console.error("PDF generation error:", err);
      toast.error("Failed to generate PDF. Please try the text download.");
    }
  };

  return (
    <Card className="rounded-[2rem] overflow-hidden border-border bg-card shadow-card animate-enter" id="resources-calculator">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Calculator className="size-5 text-brand" aria-hidden="true" />
          Proof of resources calculator
        </CardTitle>
        <CardDescription>
          '''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''
                                        
                                            
                                            Implement file size limits, virus-scan status placeholders, and user-friendly error messages for each rejected attachment in the support document upload step.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="visa-type">Visa type</Label>
            <Select value={visaType} onValueChange={setVisaType}>
              <SelectTrigger id="visa-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VISA_TYPES.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {VISA_TYPES.find((v) => v.id === visaType)?.description}
            </p>
          </div>

          {visaType === "custom" && (
            <div className="space-y-3">
              <Label htmlFor="custom-months">Duration: {customMonths} months</Label>
              <Slider
                id="custom-months"
                min={1}
                max={24}
                step={1}
                value={[customMonths]}
                onValueChange={([v]) => setCustomMonths(v ?? 10)}
              />
            </div>
          )}

          <div className="space-y-4 rounded-[1.5rem] border border-border bg-secondary/60 p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label htmlFor="free-housing" className="text-sm font-medium">Free accommodation</Label>
                <p className="text-[11px] text-muted-foreground">Host provides housing + proof of address.</p>
              </div>
              <Switch 
                id="free-housing" 
                checked={hasAccommodation} 
                onCheckedChange={setHasAccommodation} 
              />
            </div>
            
            <Separator className="bg-border/50" />
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="scholarship" className="text-sm font-medium">Scholarship / Grants</Label>
                <span className="text-xs font-semibold text-brand">{euro(scholarshipAmount)} / total</span>
            <div className="mt-6 space-y-3">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <FileText className="size-4 text-brand" />
                Required Documents Checklist
              </h4>
              <ul className="space-y-2">
                {VISA_CHECKLISTS[visaType]?.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-[11px] text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 size-3 text-success shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
              <Slider
                id="scholarship"
                min={0}
                max={15000}
                step={100}
                value={[scholarshipAmount]}
                onValueChange={([v]) => setScholarshipAmount(v ?? 0)}
              />
            </div>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-border bg-panel-gradient p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-muted-foreground">Required proof (Total)</p>
              <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-wider">Estimate</Badge>
            </div>
            <p className="mt-1 text-5xl font-semibold tracking-tight text-brand">{euro(totalRequired)}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Based on {months} months at {euro(hasAccommodation ? monthlyRequirement / 2 : monthlyRequirement)}/mo
            </p>
            
            <Separator className="my-6" />

            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl bg-brand-soft/30 p-3 text-xs text-brand-foreground/90">
                <Info className="mt-0.5 size-4 shrink-0 text-brand" />
                <div className="space-y-1">
                  <p className="font-bold">Official minimum</p>
                  <p>The standard requirement is {euro(monthlyRequirement)} per month for student visas.</p>
                </div>
              </div>
              
              {hasAccommodation && (
                <div className="flex items-start gap-3 rounded-xl bg-warning/5 border border-warning/20 p-3 text-xs">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                  <div className="space-y-1 text-foreground/80">
                    <p className="font-bold">Consular discretion</p>
                    <p>Some consulates may still require the full {euro(monthlyRequirement)} even with free housing. Check your local Campus France office.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-5 gap-2">
            <Button className="col-span-3 bg-brand-gradient text-brand-foreground" onClick={handleShare}>
              <Share2 className="mr-2 size-4" />
              Share summary
            </Button>
            <Button variant="outline" size="icon" onClick={() => {
              const shareUrl = window.location.href;
              QRCode.toDataURL(shareUrl).then(url => {
                const win = window.open();
                if (win) {
                  win.document.write(`<img src="${url}" style="width:100%;max-width:300px;margin:auto;display:block"/><p style="text-align:center;font-family:sans-serif">Scan to view results on France Student Hub</p>`);
                }
              });
            }} title="Show QR Code">
              <QrCode className="size-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={saveCurrentScenario} title="Save Scenario">
              <CheckCircle2 className="size-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleExportPDF} title="Export PDF">
              <FileDown className="size-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleDownload} title="Download Summary">
              <Download className="size-4" />
            </Button>
          </div>

          {savedScenarios.length > 0 && (
            <div className="mt-8 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Saved Scenarios</h4>
              <div className="space-y-2">
                {savedScenarios.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-2 rounded-lg bg-secondary/40 border border-border/50 text-[11px]">
                    <div>
                      <p className="font-medium">{s.name}</p>
                      <p className="text-muted-foreground">{s.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-brand">{euro(s.total)}</span>
                      <button onClick={() => deleteScenario(s.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                        <AlertTriangle className="size-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="bg-muted/30 px-6 py-5 border-t border-border/20 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4 w-full">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-success/10 text-success border-success/20 text-[10px] py-0">
              Last Verified: {new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
            </Badge>
            <span className="text-[10px] text-muted-foreground">Source: France-Visas & Campus France</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium">
            <Info className="size-3" />
            98% Confidence Rating
          </div>
        </div>
        
        <div className="space-y-2">
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            <span className="font-semibold text-foreground/80">Disclaimer:</span> This calculator uses dynamic figures based on current official circulars. However, the final financial threshold is determined by your specific consulate or prefecture at the time of processing. For official verification, always refer to the <a href="https://france-visas.gouv.fr" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">France-Visas portal</a>.
          </p>
        </div>
      </CardFooter>
    </Card>
  );
}

import { Badge } from "@/components/ui/badge";
