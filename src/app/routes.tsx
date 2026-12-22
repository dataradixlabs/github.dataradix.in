import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router';
import { SEOManager } from '@/app/components/ui/SEOManager';
import { RootLayout } from '@/app/components/RootLayout';

// Lazy load pages
const HomePage = lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then(m => ({ default: m.AboutPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then(m => ({ default: m.ServicesPage })));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage').then(m => ({ default: m.ServiceDetailPage })));
const CaseStudiesPage = lazy(() => import('./pages/CaseStudiesPage').then(m => ({ default: m.CaseStudiesPage })));
const CaseStudyDetailPage = lazy(() => import('./pages/CaseStudyDetailPage').then(m => ({ default: m.CaseStudyDetailPage })));
const BlogPage = lazy(() => import('./pages/BlogPage').then(m => ({ default: m.BlogPage })));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage').then(m => ({ default: m.BlogPostPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then(m => ({ default: m.ContactPage })));
const Capabilities3DPage = lazy(() => import('./pages/Capabilities3DPage').then(m => ({ default: m.Capabilities3DPage })));
const ShowreelPage = lazy(() => import('./pages/ShowreelPage').then(m => ({ default: m.ShowreelPage })));
const LearnPage = lazy(() => import('./pages/LearnPage').then(m => ({ default: m.LearnPage })));
const LearnDetailPage = lazy(() => import('./pages/LearnDetailPage').then(m => ({ default: m.LearnDetailPage })));
const ToolsPage = lazy(() => import('./pages/ToolsPage').then(m => ({ default: m.ToolsPage })));
const SipCalculatorPage = lazy(() => import('./pages/tools/SipCalculatorPage').then(m => ({ default: m.SipCalculatorPage })));
const LumpsumVsSipPage = lazy(() => import('./pages/tools/LumpsumVsSipPage').then(m => ({ default: m.LumpsumVsSipPage })));
const SwpCalculatorPage = lazy(() => import('./pages/tools/SwpCalculatorPage').then(m => ({ default: m.SwpCalculatorPage })));
const EmiCalculatorPage = lazy(() => import('./pages/tools/EmiCalculatorPage').then(m => ({ default: m.EmiCalculatorPage })));
const SalaryCalculatorPage = lazy(() => import('./pages/tools/SalaryCalculatorPage').then(m => ({ default: m.SalaryCalculatorPage })));
const PpfFdRdPage = lazy(() => import('./pages/tools/PpfFdRdPage').then(m => ({ default: m.PpfFdRdPage })));
const FireCalculatorPage = lazy(() => import('./pages/tools/FireCalculatorPage').then(m => ({ default: m.FireCalculatorPage })));
const JsonFormatterPage = lazy(() => import('./pages/tools/JsonFormatterPage').then(m => ({ default: m.JsonFormatterPage })));
const JwtDecoderPage = lazy(() => import('./pages/tools/JwtDecoderPage').then(m => ({ default: m.JwtDecoderPage })));
const RegexTesterPage = lazy(() => import('./pages/tools/RegexTesterPage').then(m => ({ default: m.RegexTesterPage })));
const CronBuilderPage = lazy(() => import('./pages/tools/CronBuilderPage').then(m => ({ default: m.CronBuilderPage })));
const EncodingUuidPage = lazy(() => import('./pages/tools/EncodingUuidPage').then(m => ({ default: m.EncodingUuidPage })));
const KafkaEstimatorPage = lazy(() => import('./pages/tools/KafkaEstimatorPage').then(m => ({ default: m.KafkaEstimatorPage })));
const MvpCostEstimatorPage = lazy(() => import('./pages/tools/MvpCostEstimatorPage').then(m => ({ default: m.MvpCostEstimatorPage })));
const CloudCostEstimatorPage = lazy(() => import('./pages/tools/CloudCostEstimatorPage').then(m => ({ default: m.CloudCostEstimatorPage })));
const RunwayCalculatorPage = lazy(() => import('./pages/tools/RunwayCalculatorPage').then(m => ({ default: m.RunwayCalculatorPage })));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then(m => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('./pages/TermsPage').then(m => ({ default: m.TermsPage })));
const CookiePage = lazy(() => import('./pages/CookiePage').then(m => ({ default: m.CookiePage })));
const DeveloperPortfolioPage = lazy(() => import('./pages/DeveloperPortfolioPage').then(m => ({ default: m.DeveloperPortfolioPage })));
const DeveloperPortfolioPage2 = lazy(() => import('./pages/DeveloperPortfolioPage2').then(m => ({ default: m.DeveloperPortfolioPage2 })));
const DeveloperPortfolioPage3 = lazy(() => import('./pages/DeveloperPortfolioPage3').then(m => ({ default: m.DeveloperPortfolioPage3 })));
const DeveloperPortfolioPage4 = lazy(() => import('./pages/DeveloperPortfolioPage4').then(m => ({ default: m.DeveloperPortfolioPage4 })));
const GenericLandingPage = lazy(() => import('./pages/GenericLandingPage').then(m => ({ default: m.GenericLandingPage })));
import { LANDING_PAGES_REGISTRY } from '@/app/data/landingPages';

// Loading component
function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-border border-t-foreground animate-spin" />
    </div>
  );
}

// Canonical Blog Article Alias Resolver
function BlogPostAliasResolver() {
  const { id } = useParams();
  const BLOG_ALIASES: Record<string, string> = {
    'contract-testing-with-pact': 'microservices-communication-contract-testing-with-pact-framework',
    'testing-microservices-contract-tests': 'microservices-communication-contract-testing-with-pact-framework',
    'structured-concurrency-and-scoped-values-in-java': 'java-structured-concurrency-scoped-values-vs-threadlocal-under-high-load',
    'dependency-injection-scala-guide': 'scala-3-context-functions-dependency-injection-without-framework-magic',
    'the-no-framework-scala-dependency-injection-framework': 'scala-3-context-functions-dependency-injection-without-framework-magic',
    'reactive-kafka-with-akka-streams': 'building-reliable-at-least-once-delivery-with-akka-streams-and-kafka-offsets',
  };

  const targetId = id && BLOG_ALIASES[id] ? BLOG_ALIASES[id] : id;
  if (id && BLOG_ALIASES[id]) {
    return <Navigate to={`/blog/${targetId}`} replace />;
  }
  return <BlogPostPage />;
}

export function AppRoutes() {
  return (
    <>
      <SEOManager />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/developer-portfolio" element={<DeveloperPortfolioPage />} />
          <Route path="/developer-portfolio-2" element={<DeveloperPortfolioPage2 />} />
          <Route path="/developer-portfolio-3" element={<DeveloperPortfolioPage3 />} />
          <Route path="/developer-portfolio-4" element={<DeveloperPortfolioPage4 />} />
          <Route element={<RootLayout />}>
            <Route path="/" element={<HomePage />} />
            
            {/* Core Pages & Canonical Aliases */}
            <Route path="/about" element={<AboutPage />} />
            <Route path="/about-us" element={<AboutPage />} />
            
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/contact-us" element={<ContactPage />} />

            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/privacy-policy" element={<PrivacyPage />} />

            <Route path="/terms" element={<TermsPage />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />

            {/* Services & Semantic Aliases */}
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/web-application-development" element={<Navigate to="/services/web-development-services" replace />} />
            <Route path="/services/cloud-devops" element={<Navigate to="/services/cloud-infrastructure-devops" replace />} />
            <Route path="/services/devops-as-a-service" element={<Navigate to="/services/cloud-infrastructure-devops" replace />} />
            <Route path="/services/data-engineering" element={<Navigate to="/services/scala-data-engineering" replace />} />
            <Route path="/services/big-data-software-development" element={<Navigate to="/services/scala-data-engineering" replace />} />
            <Route path="/services/ai-ml-development" element={<Navigate to="/services/data-engineering-ai-solutions" replace />} />
            <Route path="/services/machine-learning-services" element={<Navigate to="/services/data-engineering-ai-solutions" replace />} />
            <Route path="/services/software-development-audit-and-consulting" element={<Navigate to="/services/it-strategy-consulting" replace />} />
            <Route path="/services/scala" element={<Navigate to="/services/scala-backend-engineering" replace />} />
            <Route path="/services/:id" element={<ServiceDetailPage />} />

            {/* Case Studies */}
            <Route path="/case-studies" element={<CaseStudiesPage />} />
            <Route path="/case-studies/:id" element={<CaseStudyDetailPage />} />

            {/* Blogs & Semantic Aliases */}
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blogs" element={<BlogPage />} />
            <Route path="/blog/:id" element={<BlogPostAliasResolver />} />
            <Route path="/blogs/:id" element={<BlogPostAliasResolver />} />

            {/* Learn & Capabilities */}
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/learn/scala/:slug" element={<LearnDetailPage />} />

            {/* Free Tools Hub */}
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/tools/sip-calculator" element={<SipCalculatorPage />} />
            <Route path="/tools/lumpsum-vs-sip" element={<LumpsumVsSipPage />} />
            <Route path="/tools/swp-calculator" element={<SwpCalculatorPage />} />
            <Route path="/tools/emi-calculator" element={<EmiCalculatorPage />} />
            <Route path="/tools/salary-calculator" element={<SalaryCalculatorPage />} />
            <Route path="/tools/ppf-fd-rd-calculator" element={<PpfFdRdPage />} />
            <Route path="/tools/fire-calculator" element={<FireCalculatorPage />} />
            <Route path="/tools/json-formatter" element={<JsonFormatterPage />} />
            <Route path="/tools/jwt-decoder" element={<JwtDecoderPage />} />
            <Route path="/tools/regex-tester" element={<RegexTesterPage />} />
            <Route path="/tools/cron-builder" element={<CronBuilderPage />} />
            <Route path="/tools/encoding-uuid" element={<EncodingUuidPage />} />
            <Route path="/tools/kafka-estimator" element={<KafkaEstimatorPage />} />
            <Route path="/tools/mvp-cost-estimator" element={<MvpCostEstimatorPage />} />
            <Route path="/tools/cloud-cost-estimator" element={<CloudCostEstimatorPage />} />
            <Route path="/tools/runway-calculator" element={<RunwayCalculatorPage />} />
            <Route path="/3d-capabilities" element={<Capabilities3DPage />} />
            <Route path="/showreel" element={<ShowreelPage />} />

            {/* Standalone Landing Pages & Vertical Hubs (Phase 2) */}
            {Object.entries(LANDING_PAGES_REGISTRY).map(([slug, data]) => (
              <Route
                key={slug}
                path={`/${slug}`}
                element={<GenericLandingPage data={data} />}
              />
            ))}

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
