import React, { useState, useMemo } from "react";
import {
  Plus,
  Edit,
  Mail,
  Headphones,
  Users,
  RefreshCw,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, DataTableColumn, DataTableAction } from "@/components/table";
import StatusCell from "@/components/StatusCell";
import { StatCard, StatGrid } from "@/components/common";
import { useChatAgents } from "../hooks";
import { ChatAgentDialog, AssignedUsersModal } from "../components";
import { ChatAgent, ChatAgentFormData } from "../types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export const ChatAgentManagement: React.FC<any> = ({ permissions }) => {
  const {
    chatAgents,
    loading,
    submitting,
    resendingId,
    assignedUsers,
    loadingAssignedUsers,
    refreshChatAgents,
    saveChatAgent,
    resendCredentials,
    fetchAssignedUsers,
    chatAgentStatusUpdateApi,
  } = useChatAgents();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [resendTarget, setResendTarget] = useState<ChatAgent | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<ChatAgent | null>(null);

  // Assigned users modal
  const [isAssignedModalOpen, setIsAssignedModalOpen] = useState(false);
  const [viewingAgent, setViewingAgent] = useState<ChatAgent | null>(null);

  // Top KPI Stats
  const stats = useMemo(() => {
    const total = chatAgents.length;
    const active = chatAgents.filter((a) => a.status === "Active" || a.status === "active").length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [chatAgents]);

  const handleCreate = () => {
    setSelectedAgent(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (item: ChatAgent) => {
    setSelectedAgent(item);
    setIsDialogOpen(true);
  };

  const handleViewAssigned = (agent: ChatAgent) => {
    setViewingAgent(agent);
    setIsAssignedModalOpen(true);
    fetchAssignedUsers(agent.id);
  };

  const columns: DataTableColumn<ChatAgent>[] = [
    {
      key: "name",
      header: "Support Agent",
      render: (item: ChatAgent) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 font-bold flex items-center justify-center text-xs">
            {item.name ? item.name.charAt(0).toUpperCase() : "C"}
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-slate-900 text-sm">{item.name}</span>
            <span className="text-xs text-slate-400">ID: {item.id}</span>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Contact Info",
      render: (item: ChatAgent) => (
        <div className="flex flex-col gap-0.5 text-xs text-slate-600">
          <span className="flex items-center gap-1.5 font-medium text-slate-900">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            {item.email}
          </span>
          {item.mobileNumber && (
            <span className="flex items-center gap-1.5 text-slate-500">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {item.countryCode ? `+${item.countryCode} ` : ""}
              {item.mobileNumber}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "assigned_customers",
      header: "Assigned Customers",
      render: (item: ChatAgent) => (
        <button
          type="button"
          onClick={() => handleViewAssigned(item)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-50 text-teal-700 hover:bg-teal-100 transition-colors border border-teal-200/80 shadow-2xs"
        >
          <Users className="w-3.5 h-3.5" />
          View Customers
        </button>
      ),
    },
    {
      key: "credentials",
      header: "Credentials",
      render: (item: ChatAgent) => {
        const isResending = resendingId === item.id;
        return (
          <button
            type="button"
            onClick={() => setResendTarget(item)}
            disabled={isResending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors border border-slate-200 disabled:opacity-50"
            title="Email login credentials to chat agent"
          >
            {isResending ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-500" />
            ) : (
              <Mail className="w-3.5 h-3.5 text-slate-500" />
            )}
            Resend Email
          </button>
        );
      },
    },
    {
      key: "status",
      header: "Agent Status",
      render: (item: ChatAgent) => (
        <StatusCell
          item={item}
          setSave={() => refreshChatAgents()}
          permissions={permissions?.update !== false}
          save={false}
          apiLink={chatAgentStatusUpdateApi}
        />
      ),
    },
  ];

  const actions: DataTableAction<ChatAgent>[] = [
    {
      icon: Edit,
      label: "Edit Agent",
      onClick: (item: ChatAgent) => handleEdit(item),
      variant: "ghost",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Stats Grid */}
      <StatGrid columns={3}>
        <StatCard
          title="Total Support Agents"
          value={stats.total}
          subtext="Configured customer chat representatives"
          icon={Headphones}
          color="teal"
        />
        <StatCard
          title="Active Live Agents"
          value={stats.active}
          subtext="Agents receiving live customer messages"
          icon={ShieldCheck}
          color="emerald"
        />
        <StatCard
          title="Offline / Inactive"
          value={stats.inactive}
          subtext="Deactivated support accounts"
          icon={Headphones}
          color="amber"
        />
      </StatGrid>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Chat Agents Directory</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage live support staff, assigned chat customer queues, and agent credentials
            </p>
          </div>
          {permissions?.create !== false && (
            <Button
              onClick={handleCreate}
              className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-medium text-xs px-4 py-2 shadow-xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Support Agent
            </Button>
          )}
        </div>

        <DataTable
          data={chatAgents}
          columns={columns}
          searchPlaceholder="Search support agent by name or email..."
          searchFields={["name", "email", "mobileNumber"]}
          filters={[]}
          actions={actions}
          onRefresh={refreshChatAgents}
          loading={loading}
          isLoadApi={false}
          emptyMessage="No chat agents found"
        />
      </div>

      {/* Add / Edit Dialog */}
      <ChatAgentDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        agent={selectedAgent}
        onSubmit={saveChatAgent}
        loading={submitting}
      />

      {/* Assigned Customers Modal */}
      <AssignedUsersModal
        open={isAssignedModalOpen}
        onOpenChange={setIsAssignedModalOpen}
        agent={viewingAgent}
        users={assignedUsers}
        loading={loadingAssignedUsers}
      />

      {/* Resend Credentials Confirmation Dialog */}
      <Dialog open={Boolean(resendTarget)} onOpenChange={(open) => !open && setResendTarget(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Resend Chat Agent Credentials</DialogTitle>
            <DialogDescription>
              Are you sure you want to resend login credentials to{" "}
              <span className="font-semibold text-slate-800">
                {resendTarget?.name || "this chat agent"}
              </span>
              {resendTarget?.email ? ` (${resendTarget.email})` : ""}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setResendTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (resendTarget) {
                  resendCredentials(resendTarget.id);
                  setResendTarget(null);
                }
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Yes, Resend
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ChatAgentManagement;
