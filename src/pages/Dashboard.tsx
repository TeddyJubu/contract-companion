import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Shield, Plus, Search, FileText, LogOut } from "lucide-react";
import { mockChangeOrders, ChangeOrderStatus } from "@/lib/mock-data";

const statusConfig: Record<ChangeOrderStatus, { label: string; class: string }> = {
  draft: { label: "Draft", class: "bg-muted text-muted-foreground" },
  pending: { label: "Pending", class: "bg-warning/15 text-warning border-warning/30" },
  approved: { label: "Approved", class: "bg-primary/15 text-primary border-primary/30" },
  declined: { label: "Declined", class: "bg-destructive/15 text-destructive border-destructive/30" },
};

const Dashboard = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = mockChangeOrders.filter((co) => {
    const matchSearch =
      co.projectName.toLowerCase().includes(search.toLowerCase()) ||
      co.clientName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || co.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-bold">ScopeShield</span>
          </Link>
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            <LogOut className="h-4 w-4 mr-1" /> Sign Out
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">Change Orders</h1>
            <p className="text-muted-foreground text-sm">Manage all your project change orders</p>
          </div>
          <Button asChild>
            <Link to="/dashboard/new">
              <Plus className="h-4 w-4 mr-1" /> New Change Order
            </Link>
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by project or client…"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="declined">Declined</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p>No change orders found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((co) => (
              <Link key={co.id} to={`/dashboard/order/${co.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{co.projectName}</h3>
                        <Badge
                          variant="outline"
                          className={`text-xs shrink-0 ${statusConfig[co.status].class}`}
                        >
                          {statusConfig[co.status].label}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {co.clientName} · {co.items.length} item{co.items.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-semibold text-lg">
                        ${co.total.toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(co.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
