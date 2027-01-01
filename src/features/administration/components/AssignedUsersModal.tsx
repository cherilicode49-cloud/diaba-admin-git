import React, { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, Search, Phone, Mail, Calendar, ChevronLeft, ChevronRight, User } from "lucide-react";
import { AssignedCustomer, ChatAgent } from "../types";

interface AssignedUsersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agent: ChatAgent | null;
  users: AssignedCustomer[];
  loading?: boolean;
}

export const AssignedUsersModal: React.FC<AssignedUsersModalProps> = ({
  open,
  onOpenChange,
  agent,
  users,
  loading = false,
}) => {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const filtered = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter((u: any) => {
      const name = (u.name || u.user_name || "").toLowerCase();
      const email = (u.email || u.user_email || "").toLowerCase();
      const mobile = (u.mobileNumber || u.user_mobile_number || u.phone || "").toLowerCase();
      return name.includes(q) || email.includes(q) || mobile.includes(q);
    });
  }, [users, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-600" />
              <span>Assigned Customers</span>
            </div>
            {agent && (
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg">
                Agent: {agent.name}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search assigned customer by name, email, or phone..."
              className="pl-10 rounded-xl border-slate-200"
            />
          </div>

          {/* List or Loading or Empty */}
          {loading ? (
            <div className="py-12 text-center text-slate-500 space-y-2">
              <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm">Loading assigned customers...</p>
            </div>
          ) : paginated.length === 0 ? (
            <div className="py-12 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              <User className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-600">No Customers Found</p>
              <p className="text-xs text-slate-400">
                {search ? "Try adjusting your search criteria" : "This agent has no customers assigned yet"}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {paginated.map((user: any, idx) => {
                const displayName = user.name || user.user_name || "Customer";
                const displayEmail = user.email || user.user_email;
                const displayMobile = user.mobileNumber || user.user_mobile_number || user.phone;
                const rawCountryCode = user.countryCode || user.user_country_code;
                const displayCountryCode = rawCountryCode
                  ? String(rawCountryCode).startsWith("+")
                    ? rawCountryCode
                    : `+${rawCountryCode} `
                  : "";
                const displayDate = user.created_at || user.assigned_date;

                return (
                  <div
                    key={user.id || idx}
                    className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl hover:bg-slate-100/60 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-800 font-bold flex items-center justify-center text-xs">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{displayName}</p>
                        <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                          {displayEmail && (
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3 text-slate-400" /> {displayEmail}
                            </span>
                          )}
                          {displayMobile && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-400" />{" "}
                              {displayCountryCode}
                              {displayMobile}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {displayDate && (
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(displayDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs text-slate-500 font-medium">
                Page {currentPage} of {totalPages} ({filtered.length} total)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-xl border-slate-200"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-xl border-slate-200"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
