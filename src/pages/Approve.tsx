import { useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, CheckCircle, XCircle } from "lucide-react";
import { mockChangeOrders } from "@/lib/mock-data";
import { toast } from "sonner";

const Approve = () => {
  const { token } = useParams();
  const order = mockChangeOrders.find((o) => o.token === token);

  const [signatureName, setSignatureName] = useState("");
  const [declineReason, setDeclineReason] = useState("");
  const [showDecline, setShowDecline] = useState(false);
  const [submitted, setSubmitted] = useState<"approved" | "declined" | null>(null);

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-6">
            <Shield className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Link not found</h2>
            <p className="text-muted-foreground text-sm">
              This change order link may have expired or is invalid.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-muted/30">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-6">
            {submitted === "approved" ? (
              <>
                <CheckCircle className="h-12 w-12 text-primary mx-auto mb-4" />
                <h2 className="text-xl font-bold mb-2">Change Order Approved!</h2>
                <p className="text-muted-foreground text-sm">
                  A signed PDF has been sent to your email. Thank you!
                </p>
              </>
            ) : (
              <>
                <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                <h2 className="text-xl font-bold mb-2">Change Order Declined</h2>
                <p className="text-muted-foreground text-sm">
                  The contractor has been notified of your decision.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleApprove = () => {
    if (!signatureName.trim()) {
      toast.error("Please type your full name to sign");
      return;
    }
    toast.success("Change order approved!");
    setSubmitted("approved");
  };

  const handleDecline = () => {
    toast.success("Change order declined");
    setSubmitted("declined");
  };

  return (
    <div className="min-h-screen bg-muted/30 px-6 py-10">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <Shield className="h-8 w-8 text-primary mx-auto mb-3" />
          <h1 className="text-2xl font-bold">Change Order for Review</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Sent by your contractor via ScopeShield
          </p>
        </div>

        {/* Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{order.projectName}</CardTitle>
            <p className="text-sm text-muted-foreground">For: {order.clientName}</p>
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
            {order.notes && (
              <div className="mt-4 p-3 bg-muted rounded-md">
                <p className="text-sm text-muted-foreground font-medium mb-1">Notes</p>
                <p className="text-sm">{order.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Approve */}
        {!showDecline && (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Type your full name to e-sign *</label>
                <Input
                  placeholder="Your full legal name"
                  value={signatureName}
                  onChange={(e) => setSignatureName(e.target.value)}
                />
                {signatureName && (
                  <p className="text-2xl italic font-serif text-foreground/80 pt-2 border-b border-foreground/20 pb-1">
                    {signatureName}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Date: {new Date().toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button className="flex-1" size="lg" onClick={handleApprove}>
                  <CheckCircle className="h-4 w-4 mr-1" /> Approve & E-Sign
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  size="lg"
                  onClick={() => setShowDecline(true)}
                >
                  Decline
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Decline */}
        {showDecline && (
          <Card className="border-destructive/20">
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Reason for declining (optional)</label>
                <Textarea
                  placeholder="Let the contractor know why…"
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={handleDecline}
                >
                  <XCircle className="h-4 w-4 mr-1" /> Confirm Decline
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowDecline(false)}
                >
                  Go Back
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <p className="text-xs text-muted-foreground text-center">
          Powered by ScopeShield · Secure change order management
        </p>
      </div>
    </div>
  );
};

export default Approve;
