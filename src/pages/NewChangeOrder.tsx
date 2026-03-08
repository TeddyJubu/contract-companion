import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, ArrowLeft, Plus, Trash2, Send } from "lucide-react";
import { toast } from "sonner";

interface LineItem {
  id: string;
  description: string;
  amount: string;
}

const NewChangeOrder = () => {
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<LineItem[]>([
    { id: crypto.randomUUID(), description: "", amount: "" },
  ]);

  const addItem = () => {
    setItems([...items, { id: crypto.randomUUID(), description: "", amount: "" }]);
  };

  const removeItem = (id: string) => {
    if (items.length === 1) return;
    setItems(items.filter((i) => i.id !== id));
  };

  const updateItem = (id: string, field: "description" | "amount", value: string) => {
    setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)));
  };

  const total = items.reduce((sum, i) => sum + (parseFloat(i.amount) || 0), 0);

  const handleSubmit = (asDraft: boolean) => {
    if (!projectName || !clientName || !clientEmail) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (items.some((i) => !i.description || !i.amount)) {
      toast.error("Please complete all line items");
      return;
    }
    toast.success(asDraft ? "Draft saved!" : "Change order sent for approval!");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/dashboard"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-bold">New Change Order</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Change Order Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Project & Client */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="project">Project Name *</Label>
                <Input
                  id="project"
                  placeholder="Kitchen Renovation — 123 Oak St"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientName">Client Name *</Label>
                <Input
                  id="clientName"
                  placeholder="Sarah Johnson"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientEmail">Client Email *</Label>
              <Input
                id="clientEmail"
                type="email"
                placeholder="client@email.com"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
              />
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              <Label>Line Items</Label>
              {items.map((item, idx) => (
                <div key={item.id} className="flex gap-3 items-start">
                  <div className="flex-1 space-y-1">
                    {idx === 0 && <span className="text-xs text-muted-foreground">Description</span>}
                    <Input
                      placeholder="Marble countertop upgrade"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, "description", e.target.value)}
                    />
                  </div>
                  <div className="w-32 space-y-1">
                    {idx === 0 && <span className="text-xs text-muted-foreground">Amount ($)</span>}
                    <Input
                      type="number"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      value={item.amount}
                      onChange={(e) => updateItem(item.id, "amount", e.target.value)}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`shrink-0 ${idx === 0 ? "mt-5" : ""}`}
                    onClick={() => removeItem(item.id)}
                    disabled={items.length === 1}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addItem}>
                <Plus className="h-3 w-3 mr-1" /> Add Item
              </Button>
            </div>

            {/* Total */}
            <div className="flex justify-end border-t border-border pt-4">
              <div className="text-right">
                <span className="text-sm text-muted-foreground">Total</span>
                <div className="text-2xl font-bold">${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any additional context for the client…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => handleSubmit(true)}>
                Save as Draft
              </Button>
              <Button className="flex-1" onClick={() => handleSubmit(false)}>
                <Send className="h-4 w-4 mr-1" /> Send for Approval
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default NewChangeOrder;
