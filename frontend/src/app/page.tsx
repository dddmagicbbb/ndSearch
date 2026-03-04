"use client";

import { SearchInput } from "@/components/ui/SearchInput";
import { Navbar } from "@/components/ui/Navbar";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";

export default function Home() {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const t = useTranslations();

  const handleSearch = (query: string) => {
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-off-white dark:bg-space-blue">
      <Navbar />

      {/* Search Content */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        {/* Background Orbs */}
        <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-cyan-mist/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-space-blue/10 dark:bg-cyan-mist/5 blur-[120px]" />

        <div className="z-10 flex w-full max-w-4xl flex-col items-center px-6">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-8 text-center"
          >
            <h1 className="mb-4 text-5xl font-black tracking-tighter text-space-blue dark:text-off-white md:text-7xl">
              ANTIGRVITY
            </h1>
            <p className="text-lg font-medium text-slate-gray md:text-xl">
              {t("home.description")}
            </p>
          </motion.div>

          <SearchInput onSearch={handleSearch} />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-12 flex flex-wrap justify-center gap-4 text-sm text-slate-gray"
          >
            <span className="glass-effect px-4 py-2 rounded-full"># PLM 데이터 검색</span>
            <span className="glass-effect px-4 py-2 rounded-full"># ERP 부품 정보</span>
            <span className="glass-effect px-4 py-2 rounded-full"># 도면 OCR 분석</span>
            <span className="glass-effect px-4 py-2 rounded-full"># Neo4j 관계 탐색</span>
          </motion.div>
        </div>
      </div>

      <footer className="w-full text-center py-8 text-sm text-slate-400 relative z-10">
        © 2026 ANTIGRVITY AI. Powered by OpenSearch & Llama 3.
      </footer>
    </main>
  );
}
