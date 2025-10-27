import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/components/DashboardLayout';
import { InfoIcon } from 'lucide-react';

const About = () => {
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        {/* Main About Card */}
        <Card className="group transition-all duration-300 hover:shadow-lg hover:border-white/60 hover:scale-[1.02]">
          <CardHeader className="transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-white/20 group-hover:to-transparent">
            <div className="flex items-center gap-2">
              <InfoIcon className="h-6 w-6 text-primary transition-colors duration-300 group-hover:text-white" />
              <CardTitle className="transition-colors duration-300 group-hover:text-white">About TradienT</CardTitle>
            </div>
            <CardDescription className="transition-colors duration-300 group-hover:text-white/80">
              Discover our vision and meet the team
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <section className="space-y-4">
                <h3 className="text-lg font-semibold transition-colors duration-300 group-hover:text-white">
                  Project Overview
                </h3>
                <p className="text-muted-foreground leading-relaxed transition-colors duration-300 group-hover:text-white/90">
                  TradienT is a cutting-edge trading simulation platform that revolutionizes how people learn and master
                  stock trading. Our name embodies the convergence of Trading and Intelligence, reflecting our commitment
                  to smart, data-driven learning. With real-time market data integration, dynamic portfolio analytics, and
                  an innovative achievement system, TradienT creates an immersive environment where users can develop their
                  trading strategies risk-free. The platform combines sophisticated technology with an intuitive interface,
                  making complex market concepts accessible to everyone – from curious beginners to seasoned traders looking
                  to experiment with new strategies.
                </p>
              </section>

              <section className="mt-8 space-y-4">
                <h3 className="text-lg font-semibold transition-colors duration-300 group-hover:text-white">
                  Development Team
                </h3>
                <Card className="bg-card/50 transition-all duration-300 hover:shadow-md hover:border-white/60 hover:bg-white/20">
                  <CardContent className="pt-6">
                    <ul className="space-y-4">
                      <li className="flex items-center justify-between border-b border-border/50 pb-4 transition-all duration-300 hover:bg-white/30 hover:px-4 hover:-mx-4 hover:rounded-lg hover:border-white/40">
                        <span className="font-medium transition-colors duration-300 hover:text-white">Arjun Jha</span>
                        <span className="text-sm text-muted-foreground transition-colors duration-300 hover:text-white/90">RA2411026010716</span>
                      </li>
                      <li className="flex items-center justify-between border-b border-border/50 pb-4 transition-all duration-300 hover:bg-white/30 hover:px-4 hover:-mx-4 hover:rounded-lg hover:border-white/40">
                        <span className="font-medium transition-colors duration-300 hover:text-white">Atharv Bellikar</span>
                        <span className="text-sm text-muted-foreground transition-colors duration-300 hover:text-white/90">RA2411026010691</span>
                      </li>
                      <li className="flex items-center justify-between border-b border-border/50 pb-4 transition-all duration-300 hover:bg-white/30 hover:px-4 hover:-mx-4 hover:rounded-lg hover:border-white/40">
                        <span className="font-medium transition-colors duration-300 hover:text-white">Vignesh Ragav</span>
                        <span className="text-sm text-muted-foreground transition-colors duration-300 hover:text-white/90">RA2411026010701</span>
                      </li>
                      <li className="flex items-center justify-between pb-4 transition-all duration-300 hover:bg-white/30 hover:px-4 hover:-mx-4 hover:rounded-lg">
                        <span className="font-medium transition-colors duration-300 hover:text-white">Aditya Kumar</span>
                        <span className="text-sm text-muted-foreground transition-colors duration-300 hover:text-white/90">RA2411026010699</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </section>
            </div>
          </CardContent>
        </Card>

        {/* Additional Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="group transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,255,255,0.4)] hover:border-white/60 hover:scale-[1.02]">
            <CardHeader className="transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-white/20 group-hover:to-transparent">
              <CardTitle className="transition-colors duration-300 group-hover:text-white">
                Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground transition-colors duration-300 group-hover:text-white/90">
                To democratize trading education through innovative simulation technology, making financial markets 
                accessible and understandable for everyone.
              </p>
            </CardContent>
          </Card>

          <Card className="group transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,255,255,0.4)] hover:border-white/60 hover:scale-[1.02]">
            <CardHeader className="transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-white/20 group-hover:to-transparent">
              <CardTitle className="transition-colors duration-300 group-hover:text-white">
                Technology Stack
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground transition-colors duration-300 group-hover:text-white/90">
                Built with modern technologies including Next.js, TypeScript, Tailwind CSS, and real-time data APIs 
                to deliver a seamless trading experience.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default About;