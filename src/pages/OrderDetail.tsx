import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, ArrowLeft, Download, Send, CheckCircle, XCircle, Clock, FileText } from "lucide-react";
import { mockChangeOrders, ChangeOrderStatus } from "@/lib/mock-data";
import { toast } from "sonner";

const statusConfig: Record<ChangeOrderStatus, { label: string; icon: any; class: string }> = {
  draft: { label: "Draft", icon: FileText, class: "bg-muted text-muted-foreground" },
  pending: { label: "Pending Approval", icon: Clock, class: "bg-warning/15 text-warning border-warning/30" },
  approved: { label: "Approved", icon: CheckCircle, class: "bg-primary/15 text-primary border-primary/30" },
  declined: { label: "Declined", icon: XCircle, class: "bg-destructive/15 text-destructive border-destructive/30" },
};

const OrderDetail = () => {
  const { id } = useParams();
  const order = mockChangeOrders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Change order not found.</p>
      </div>
    );
  }

  const config = statusConfig[order.status];
  const StatusIcon = config.icon;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/dashboard"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-bold">Change Order</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Header info */}
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold mb-1">{order.projectName}</h1>
            <p className="text-sm text-muted-foreground">
              {order.clientName} · {order.clientEmail}
            </p>
          </div>
          <Badge variant="outline" className={`self-start flex items-center gap-1.5 px-3 py-1.5 ${config.class}`}>
            <StatusIcon className="h-3.5 w-3.5" />
            {config.label}
          </Badge>
        </div>

        {/* Items */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Line Items</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right w-32">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell className="text-right font-medium">
                      ${item.amount.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="border-t-2">
                  <TableCell className="font-semibold">Total</TableCell>
                  <TableCell className="text-right font-bold text-lg">
                    ${order.total.toLocaleString()}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Notes */}
        {order.notes && (
          <Card>
            <CardContent className="pt-6">
              <Label className="text-sm font-medium text-muted-foreground">Notes</Label>
              <p className="mt-1">{order.notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Signature / Status details */}
        {order.status === "approved" && (
          <Card className="border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="h-5 w-5 text-primary" />
                <span className="font-semibold">Approved & Signed</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Signed by</span>
                  <p className="font-medium italic text-lg">{order.signatureName}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Date</span>
                  <p className="font-medium">
                    {order.approvedAt && new Date(order.approvedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {order.status === "declined" && order.declineReason && (
          <Card className="border-destructive/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="h-5 w-5 text-destructive" />
                <span className="font-semibold">Declined</span>
              </div>
              <p className="text-sm text-muted-foreground">{order.declineReason}</p>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          {order.status === "draft" && (
            <Button className="flex-1" onClick={() => toast.info("Will send when backend is connected")}>
              <Send className="h-4 w-4 mr-1" /> Send for Approval
            </Button>
          )}
          {order.status === "approved" && (
            <Button variant="outline" className="flex-1" onClick={() => toast.info("PDF download coming with Cloud integration")}>
              <Download className="h-4 w-4 mr-1" /> Download PDF
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Created {new Date(order.createdAt).toLocaleDateString()}
        </p>
      </main>
    </div>
  );
};

const Label = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <span className={className}>{children}</span>
);

export default OrderDetail;
