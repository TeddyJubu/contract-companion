import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, FileText, Send, CheckCircle, DollarSign, Clock } from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" as const },
  }),
};

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg tracking-tight">ScopeShield</span>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link to="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <Badge variant="secondary" className="mb-6 text-sm px-4 py-1.5">
              Built for contractors
            </Badge>
          </motion.div>
          <motion.h1
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6"
            initial="hidden" animate="visible" variants={fadeUp} custom={1}
          >
            Never lose money on{" "}
            <span className="text-primary">scope creep</span> again
          </motion.h1>
          <motion.p
            className="text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto mb-10"
            initial="hidden" animate="visible" variants={fadeUp} custom={2}
          >
            Create change orders in seconds. Get client e-signatures instantly.
            Keep a bulletproof paper trail for every project upgrade.
          </motion.p>
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial="hidden" animate="visible" variants={fadeUp} custom={3}
          >
            <Button size="lg" className="text-base px-8" asChild>
              <Link to="/signup">Start Free Trial</Link>
            </Button>
            <Button size="lg" variant="outline" className="text-base px-8" asChild>
              <Link to="#how-it-works">See How It Works</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 px-6 bg-muted/40">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-14">
            Three steps to protect your bottom line
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: FileText,
                title: "Create a Change Order",
                desc: "Add line items, costs, and project details in under 60 seconds.",
              },
              {
                icon: Send,
                title: "Send for Approval",
                desc: "Your client gets a link — no account needed. They review everything clearly.",
              },
              {
                icon: CheckCircle,
                title: "Get E-Signed",
                desc: "Client approves and signs digitally. Both parties get a PDF instantly.",
              },
            ].map((step, i) => (
              <motion.div
                key={step.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
              >
                <Card className="h-full border-none shadow-md bg-card">
                  <CardContent className="pt-8 pb-6 px-6 text-center">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
                      <step.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                    <p className="text-muted-foreground text-sm">{step.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-6">
        <div className="max-w-lg mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Simple, honest pricing</h2>
          <p className="text-muted-foreground mb-10">
            One plan. No per-signature fees. No hidden costs.
          </p>
          <Card className="shadow-lg border-primary/20">
            <CardContent className="p-8">
              <div className="flex items-baseline justify-center gap-1 mb-2">
                <span className="text-5xl font-bold">$19</span>
                <span className="text-muted-foreground text-lg">/mo</span>
              </div>
              <p className="text-sm text-muted-foreground mb-8">
                Unlimited change orders & signatures
              </p>
              <ul className="text-left space-y-3 mb-8">
                {[
                  "Unlimited change orders",
                  "Instant client e-signatures",
                  "Auto-generated PDF records",
                  "Email delivery to both parties",
                  "Full change order history",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm">
                    <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button className="w-full" size="lg" asChild>
                <Link to="/signup">Start Free Trial</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Social proof teaser */}
      <section className="py-16 px-6 bg-muted/40">
        <div className="max-w-4xl mx-auto grid sm:grid-cols-3 gap-8 text-center">
          {[
            { icon: DollarSign, stat: "$2,400", label: "Avg. saved per dispute" },
            { icon: Clock, stat: "< 60s", label: "To create a change order" },
            { icon: Shield, stat: "100%", label: "Legally documented" },
          ].map((s) => (
            <div key={s.label}>
              <s.icon className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-3xl font-bold">{s.stat}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span>ScopeShield</span>
          </div>
          <p>© {new Date().getFullYear()} ScopeShield. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
