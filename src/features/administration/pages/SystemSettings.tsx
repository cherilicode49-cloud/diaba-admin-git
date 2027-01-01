import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  Shield,
  RefreshCcw,
  Info,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle,
  Smartphone,
  StickyNote,
  Box,
  Type,
  Clock,
} from "lucide-react";
import JoditTextEditor from "@/components/ui/JoditTextEditor";
import { useSystemSettings } from "../hooks";

interface ContentMetricsBarProps {
  content: string;
  status?: string;
  label?: string;
}

const getEditorStats = (htmlContent: string = "") => {
  const plainText = (htmlContent || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const characters = plainText.length;
  const words = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
  const readingTime = Math.max(1, Math.ceil(words / 200));
  return { words, characters, readingTime };
};

const ContentMetricsBar: React.FC<ContentMetricsBarProps> = ({
  content,
  status = "Active",
  label = "Policy Status",
}) => {
  const { words, characters, readingTime } = getEditorStats(content);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3">
      {/* 1. Words Count Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#E3EFFD] border border-[#BFDBFE] p-3.5 shadow-2xs transition-all hover:shadow-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
            Word Count
          </span>
          <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-[#1D4ED8] flex items-center justify-center">
            <FileText className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-slate-900 tracking-tight">
            {words.toLocaleString()}
          </span>
          <span className="text-xs font-semibold text-[#1D4ED8]/80">words</span>
        </div>
      </div>

      {/* 2. Character Count Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#ECE8F8] border border-[#DDD6FE] p-3.5 shadow-2xs transition-all hover:shadow-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B21B6]">
            Characters
          </span>
          <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-[#5B21B6] flex items-center justify-center">
            <Type className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-slate-900 tracking-tight">
            {characters.toLocaleString()}
          </span>
          <span className="text-xs font-semibold text-[#5B21B6]/80">chars</span>
        </div>
      </div>

      {/* 3. Reading Time Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#FEF6E8] border border-[#FDE68A] p-3.5 shadow-2xs transition-all hover:shadow-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
            Est. Reading
          </span>
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-[#B45309] flex items-center justify-center">
            <Clock className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-slate-900 tracking-tight">
            ~{readingTime}
          </span>
          <span className="text-xs font-semibold text-[#B45309]/80">min read</span>
        </div>
      </div>

      {/* 4. Live Status Card */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-3.5 shadow-2xs transition-all hover:shadow-xs ${
          status === "Active"
            ? "bg-[#E7F6EC] border-[#A7F3D0]"
            : "bg-slate-100 border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span
            className={`text-[11px] font-bold uppercase tracking-wider ${
              status === "Active" ? "text-[#047857]" : "text-slate-600"
            }`}
          >
            {label}
          </span>
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              status === "Active"
                ? "bg-emerald-500/20 text-[#047857]"
                : "bg-slate-300 text-slate-600"
            }`}
          >
            <CheckCircle className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              status === "Active" ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
            }`}
          />
          <span className="text-xl font-black text-slate-900 tracking-tight">
            {status}
          </span>
        </div>
      </div>
    </div>
  );
};

export const SystemSettings: React.FC<{ permissions?: any }> = ({ permissions }) => {
  const {
    aboutUs,
    setAboutUs,
    terms,
    setTerms,
    privacy,
    setPrivacy,
    refund,
    setRefund,
    appDynamic,
    setAppDynamic,
    importantNote,
    setImportantNote,
    containerTerms,
    setContainerTerms,
    loading,
    savingKey,
    updatePolicy,
    updateAppDynamic,
    updateImportantNote,
    updateContainerTerms,
  } = useSystemSettings();

  const [activeTab, setActiveTab] = useState("about-us");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const policyConfigs = [
    {
      key: "about-us" as const,
      policyKey: "aboutUs" as const,
      title: "About Us",
      description: "Manage your organization's about us content and mission statement",
      icon: Info,
      color: "bg-blue-500",
      data: aboutUs,
      setter: setAboutUs,
    },
    {
      key: "terms-conditions" as const,
      policyKey: "termsAndConditions" as const,
      title: "Terms & Conditions",
      description: "Define the terms and conditions for your platform usage",
      icon: FileText,
      color: "bg-green-500",
      data: terms,
      setter: setTerms,
    },
    {
      key: "privacy-policy" as const,
      policyKey: "privacyPolicy" as const,
      title: "Privacy Policy",
      description: "Configure privacy policy and data protection guidelines",
      icon: Shield,
      color: "bg-purple-500",
      data: privacy,
      setter: setPrivacy,
    },
    {
      key: "refund-policy" as const,
      policyKey: "refundPolicy" as const,
      title: "Refund Policy",
      description: "Set up refund and return policy terms for customers",
      icon: RefreshCcw,
      color: "bg-orange-500",
      data: refund,
      setter: setRefund,
    },
  ];

  const handleSavePolicy = async (config: (typeof policyConfigs)[0]) => {
    const success = await updatePolicy(config.policyKey, config.data.id, config.data.content);
    if (success) setHasUnsavedChanges(false);
  };

  const handleSaveAppDynamic = async () => {
    const success = await updateAppDynamic(appDynamic);
    if (success) setHasUnsavedChanges(false);
  };

  const handleSaveImportantNote = async () => {
    const success = await updateImportantNote(importantNote);
    if (success) setHasUnsavedChanges(false);
  };

  const handleSaveContainerTerms = async () => {
    const success = await updateContainerTerms(containerTerms);
    if (success) setHasUnsavedChanges(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
          <p className="text-sm font-semibold text-slate-600">Loading system settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">System Settings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your platform's legal policies, application release versioning, and bilingual user announcements
          </p>
        </div>
        {hasUnsavedChanges && (
          <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200 self-start sm:self-auto">
            <AlertCircle className="h-3 w-3 mr-1" />
            Unsaved Changes
          </Badge>
        )}
      </div>

      <Separator />

      {/* Policy & Content Management Tabs (Top Tabs Layout) */}
      <Card className="border border-slate-200/80 shadow-xs rounded-2xl overflow-hidden bg-white">
        <CardHeader className="pb-4 border-b border-slate-100 bg-slate-50/40">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Content Management</span>
                <span className="text-xs font-semibold text-blue-700 bg-blue-100/70 px-2.5 py-0.5 rounded-full">
                  Jodit Editor Powered
                </span>
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 mt-1">
                Author and customize platform legal policies, bilingual announcements, and application release content
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {/* Top Tab Switcher */}
            <TabsList className="flex items-center gap-1.5 p-1.5 bg-slate-100/80 backdrop-blur-xs rounded-2xl border border-slate-200/80 overflow-x-auto custom-scrollbar h-auto w-full">
              {policyConfigs.map((config) => {
                const IconComponent = config.icon;
                const tabWords = getEditorStats(config.data.content).words;
                return (
                  <TabsTrigger
                    key={config.key}
                    value={config.key}
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs data-[state=active]:border data-[state=active]:border-slate-200/90 transition-all shrink-0"
                  >
                    <div className={`w-5 h-5 rounded-md ${config.color} flex items-center justify-center shrink-0`}>
                      <IconComponent className="h-3 w-3 text-white" />
                    </div>
                    <span>{config.title}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-200/60 text-slate-600">
                      {tabWords}w
                    </span>
                  </TabsTrigger>
                );
              })}

              {/* App Dynamic Settings Tab */}
              <TabsTrigger
                value="app-dynamic"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs data-[state=active]:border data-[state=active]:border-slate-200/90 transition-all shrink-0"
              >
                <div className="w-5 h-5 rounded-md bg-cyan-600 flex items-center justify-center shrink-0">
                  <Smartphone className="h-3 w-3 text-white" />
                </div>
                <span>App Settings</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-200/60 text-slate-600">
                  v{appDynamic.app_version || "1.0"}
                </span>
              </TabsTrigger>

              {/* Important Note Tab */}
              <TabsTrigger
                value="important-note"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs data-[state=active]:border data-[state=active]:border-slate-200/90 transition-all shrink-0"
              >
                <div className="w-5 h-5 rounded-md bg-rose-600 flex items-center justify-center shrink-0">
                  <StickyNote className="h-3 w-3 text-white" />
                </div>
                <span>Important Note</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    importantNote.status === "Active" ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                />
              </TabsTrigger>

              {/* Container Terms Tab */}
              <TabsTrigger
                value="container-terms"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs data-[state=active]:border data-[state=active]:border-slate-200/90 transition-all shrink-0"
              >
                <div className="w-5 h-5 rounded-md bg-teal-600 flex items-center justify-center shrink-0">
                  <Box className="h-3 w-3 text-white" />
                </div>
                <span>Container Terms</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    containerTerms.status === "Active" ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                />
              </TabsTrigger>
            </TabsList>

            {/* Policy Tabs */}
            {policyConfigs.map((config) => {
              const isSaving = savingKey === config.policyKey;

              return (
                <TabsContent key={config.key} value={config.key} className="mt-6 space-y-4 outline-none">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50/60 border border-slate-200/70">
                    <div className="space-y-0.5">
                      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-lg ${config.color} flex items-center justify-center`}>
                          <config.icon className="h-4 w-4 text-white" />
                        </div>
                        {config.title}
                      </h3>
                      <p className="text-xs text-slate-500 pl-9">{config.description}</p>
                    </div>
                    {permissions?.update !== false && (
                      <Button
                        onClick={() => handleSavePolicy(config)}
                        disabled={isSaving}
                        className="bg-[#1E2B8F] hover:bg-[#15206B] text-white shadow-xs rounded-xl px-5 py-2 h-auto text-xs font-bold transition-all"
                      >
                        {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
                        Save Changes
                      </Button>
                    )}
                  </div>

                  {/* Jodit Editor */}
                  <div className="space-y-3">
                    <JoditTextEditor
                      value={config.data.content}
                      onChange={(newContent) => {
                        config.setter((prev) => ({ ...prev, content: newContent }));
                        setHasUnsavedChanges(true);
                      }}
                      readOnly={permissions?.update === false}
                      placeholder={`Enter your ${config.title.toLowerCase()} content here...`}
                      minHeight={420}
                    />

                    <ContentMetricsBar content={config.data.content} status="Active" label={`${config.title} Status`} />
                  </div>
                </TabsContent>
              );
            })}

            {/* App Dynamic Settings Tab */}
            <TabsContent value="app-dynamic" className="mt-6 space-y-4 outline-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50/60 border border-slate-200/70">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-cyan-600 flex items-center justify-center">
                      <Smartphone className="h-4 w-4 text-white" />
                    </div>
                    App Dynamic Settings
                  </h3>
                  <p className="text-xs text-slate-500 pl-9">
                    Manage current live mobile app version and release update notes displayed to users
                  </p>
                </div>
                {permissions?.update !== false && (
                  <Button
                    onClick={handleSaveAppDynamic}
                    disabled={savingKey === "appDynamic"}
                    className="bg-[#1E2B8F] hover:bg-[#15206B] text-white shadow-xs rounded-xl px-5 py-2 h-auto text-xs font-bold transition-all"
                  >
                    {savingKey === "appDynamic" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    ) : (
                      <Save className="h-3.5 w-3.5 mr-1.5" />
                    )}
                    Save Changes
                  </Button>
                )}
              </div>

              {/* App Version Input */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 block">
                  Application Version Tag
                </Label>
                <div className="max-w-xs">
                  <Input
                    value={appDynamic.app_version}
                    onChange={(e) => {
                      setAppDynamic((prev) => ({ ...prev, app_version: e.target.value }));
                      setHasUnsavedChanges(true);
                    }}
                    disabled={permissions?.update === false}
                    placeholder="e.g. 1.2.4"
                    className="rounded-xl border-slate-200 font-semibold"
                  />
                </div>
              </div>

              {/* Release Notes Jodit Editor */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                    Release Notes Content
                  </Label>
                </div>
                <JoditTextEditor
                  value={appDynamic.release_note}
                  onChange={(newContent) => {
                    setAppDynamic((prev) => ({ ...prev, release_note: newContent }));
                    setHasUnsavedChanges(true);
                  }}
                  readOnly={permissions?.update === false}
                  placeholder="Enter release notes, changelog, and new features here..."
                  minHeight={360}
                />
                <ContentMetricsBar
                  content={appDynamic.release_note}
                  status="Active"
                  label="Release Notes"
                />
              </div>
            </TabsContent>

            {/* Important Note Tab (Bilingual EN & FR) */}
            <TabsContent value="important-note" className="mt-6 space-y-5 outline-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50/60 border border-slate-200/70">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-rose-600 flex items-center justify-center">
                      <StickyNote className="h-4 w-4 text-white" />
                    </div>
                    Important Note (Bilingual)
                  </h3>
                  <p className="text-xs text-slate-500 pl-9">
                    Manage broadcast alerts and announcements shown to platform users in English and French
                  </p>
                </div>
                {permissions?.update !== false && (
                  <Button
                    onClick={handleSaveImportantNote}
                    disabled={savingKey === "importantNote"}
                    className="bg-[#1E2B8F] hover:bg-[#15206B] text-white shadow-xs rounded-xl px-5 py-2 h-auto text-xs font-bold transition-all"
                  >
                    {savingKey === "importantNote" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    ) : (
                      <Save className="h-3.5 w-3.5 mr-1.5" />
                    )}
                    Save Changes
                  </Button>
                )}
              </div>

              {/* Status Toggle Card */}
              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <Label className="text-sm font-bold text-slate-900">Announcement Broadcast Status</Label>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Toggle to display or hide this alert popup across web and mobile apps
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      importantNote.status === "Active"
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {importantNote.status}
                  </span>
                  <Switch
                    checked={importantNote.status === "Active"}
                    onCheckedChange={(checked) => {
                      setImportantNote((prev) => ({
                        ...prev,
                        status: checked ? "Active" : "Inactive",
                      }));
                      setHasUnsavedChanges(true);
                    }}
                    disabled={permissions?.update === false}
                  />
                </div>
              </div>

              {/* Note (English) Editor */}
              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Important Note (English)
                </Label>
                <JoditTextEditor
                  value={importantNote.note}
                  onChange={(newContent) => {
                    setImportantNote((prev) => ({ ...prev, note: newContent }));
                    setHasUnsavedChanges(true);
                  }}
                  readOnly={permissions?.update === false}
                  placeholder="Enter important note in English..."
                  minHeight={280}
                />
                <ContentMetricsBar
                  content={importantNote.note}
                  status={importantNote.status}
                  label="English Note Status"
                />
              </div>

              {/* Note (French) Editor */}
              <div className="space-y-3 pt-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  Important Note (French / Français)
                </Label>
                <JoditTextEditor
                  value={importantNote.note_french}
                  onChange={(newContent) => {
                    setImportantNote((prev) => ({ ...prev, note_french: newContent }));
                    setHasUnsavedChanges(true);
                  }}
                  readOnly={permissions?.update === false}
                  placeholder="Entrez la note importante en français..."
                  minHeight={280}
                />
                <ContentMetricsBar
                  content={importantNote.note_french}
                  status={importantNote.status}
                  label="French Note Status"
                />
              </div>
            </TabsContent>

            {/* Container Terms Tab (Bilingual EN & FR) */}
            <TabsContent value="container-terms" className="mt-6 space-y-5 outline-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50/60 border border-slate-200/70">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center">
                      <Box className="h-4 w-4 text-white" />
                    </div>
                    Container Terms &amp; Logistics Agreement
                  </h3>
                  <p className="text-xs text-slate-500 pl-9">
                    Manage container shipping terms, demurrage terms, and customs clearance regulations
                  </p>
                </div>
                {permissions?.update !== false && (
                  <Button
                    onClick={handleSaveContainerTerms}
                    disabled={savingKey === "containerTerms"}
                    className="bg-[#1E2B8F] hover:bg-[#15206B] text-white shadow-xs rounded-xl px-5 py-2 h-auto text-xs font-bold transition-all"
                  >
                    {savingKey === "containerTerms" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    ) : (
                      <Save className="h-3.5 w-3.5 mr-1.5" />
                    )}
                    Save Changes
                  </Button>
                )}
              </div>

              {/* Status Toggle Card */}
              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <Label className="text-sm font-bold text-slate-900">Container Agreement Terms Status</Label>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Toggle whether customers must accept these terms before ordering container shipping
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      containerTerms.status === "Active"
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {containerTerms.status}
                  </span>
                  <Switch
                    checked={containerTerms.status === "Active"}
                    onCheckedChange={(checked) => {
                      setContainerTerms((prev) => ({
                        ...prev,
                        status: checked ? "Active" : "Inactive",
                      }));
                      setHasUnsavedChanges(true);
                    }}
                    disabled={permissions?.update === false}
                  />
                </div>
              </div>

              {/* Terms (English) Editor */}
              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-500" />
                  Container Terms (English)
                </Label>
                <JoditTextEditor
                  value={containerTerms.terms_en}
                  onChange={(newContent) => {
                    setContainerTerms((prev) => ({ ...prev, terms_en: newContent }));
                    setHasUnsavedChanges(true);
                  }}
                  readOnly={permissions?.update === false}
                  placeholder="Enter container terms in English..."
                  minHeight={280}
                />
                <ContentMetricsBar
                  content={containerTerms.terms_en}
                  status={containerTerms.status}
                  label="English Terms Status"
                />
              </div>

              {/* Terms (French) Editor */}
              <div className="space-y-3 pt-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Container Terms (French / Français)
                </Label>
                <JoditTextEditor
                  value={containerTerms.terms_fr}
                  onChange={(newContent) => {
                    setContainerTerms((prev) => ({ ...prev, terms_fr: newContent }));
                    setHasUnsavedChanges(true);
                  }}
                  readOnly={permissions?.update === false}
                  placeholder="Entrez les conditions du conteneur en français..."
                  minHeight={280}
                />
                <ContentMetricsBar
                  content={containerTerms.terms_fr}
                  status={containerTerms.status}
                  label="French Terms Status"
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Bottom Word Counters Overview */}
      {(() => {
        const aboutUsWords = getEditorStats(aboutUs.content).words;
        const termsWords = getEditorStats(terms.content).words;
        const privacyWords = getEditorStats(privacy.content).words;
        const refundWords = getEditorStats(refund.content).words;
        const releaseWords = getEditorStats(appDynamic.release_note).words;
        const noteWords =
          getEditorStats(importantNote.note).words +
          getEditorStats(importantNote.note_french).words;
        const containerWords =
          getEditorStats(containerTerms.terms_en).words +
          getEditorStats(containerTerms.terms_fr).words;
        const totalWords =
          aboutUsWords +
          termsWords +
          privacyWords +
          refundWords +
          releaseWords +
          noteWords +
          containerWords;

        return (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <span>Platform Content Overview</span>
                  <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                    Live Word Counters
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time document length and word statistics across all active customer-facing policies
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              {/* Card 1: Total Words */}
              <div className="rounded-2xl bg-[#ECE8F8] border border-[#DDD6FE] p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#5B21B6] truncate uppercase tracking-wider">
                    Total Words
                  </span>
                  <FileText className="w-3.5 h-3.5 text-[#5B21B6] shrink-0" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">
                    {totalWords.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-semibold text-[#5B21B6]/80 mt-0.5">
                    Across 7 sections
                  </p>
                </div>
              </div>

              {/* Card 2: About Us */}
              <div className="rounded-2xl bg-[#E3EFFD] border border-[#BFDBFE] p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#1D4ED8] truncate uppercase tracking-wider">
                    About Us
                  </span>
                  <Info className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">
                    {aboutUsWords.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-semibold text-[#1D4ED8]/80 mt-0.5">
                    words written
                  </p>
                </div>
              </div>

              {/* Card 3: Terms & Conditions */}
              <div className="rounded-2xl bg-[#FEF6E8] border border-[#FDE68A] p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#B45309] truncate uppercase tracking-wider">
                    Terms
                  </span>
                  <Shield className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">
                    {termsWords.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-semibold text-[#B45309]/80 mt-0.5">
                    words written
                  </p>
                </div>
              </div>

              {/* Card 4: Privacy Policy */}
              <div className="rounded-2xl bg-[#E7F6EC] border border-[#A7F3D0] p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#047857] truncate uppercase tracking-wider">
                    Privacy
                  </span>
                  <Shield className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">
                    {privacyWords.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-semibold text-[#047857]/80 mt-0.5">
                    words written
                  </p>
                </div>
              </div>

              {/* Card 5: Refund Policy */}
              <div className="rounded-2xl bg-[#FDE8EF] border border-[#FECDD3] p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#BE123C] truncate uppercase tracking-wider">
                    Refunds
                  </span>
                  <RefreshCcw className="w-3.5 h-3.5 text-[#BE123C] shrink-0" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">
                    {refundWords.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-semibold text-[#BE123C]/80 mt-0.5">
                    words written
                  </p>
                </div>
              </div>

              {/* Card 6: App Release Notes */}
              <div className="rounded-2xl bg-[#E0F7FA] border border-[#A5F3FC] p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#0E7490] truncate uppercase tracking-wider">
                    Release Notes
                  </span>
                  <Smartphone className="w-3.5 h-3.5 text-[#0E7490] shrink-0" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">
                    {releaseWords.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-semibold text-[#0E7490]/80 mt-0.5">
                    v{appDynamic.app_version || "1.0"} notes
                  </p>
                </div>
              </div>

              {/* Card 7: Important Note */}
              <div className="rounded-2xl bg-[#F3E5F5] border border-[#E9D5FF] p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#6D28D9] truncate uppercase tracking-wider">
                    Notice Note
                  </span>
                  <StickyNote className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">
                    {noteWords.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-semibold text-[#6D28D9]/80 mt-0.5">
                    {importantNote.status} • EN &amp; FR
                  </p>
                </div>
              </div>

              {/* Card 8: Container Terms */}
              <div className="rounded-2xl bg-[#E0F2F1] border border-[#99F6E4] p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#0F766E] truncate uppercase tracking-wider">
                    Containers
                  </span>
                  <Box className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">
                    {containerWords.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-semibold text-[#0F766E]/80 mt-0.5">
                    {containerTerms.status} • EN &amp; FR
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default SystemSettings;
