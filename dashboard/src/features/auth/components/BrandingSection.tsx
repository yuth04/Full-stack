import {
  Eye,
  EyeOff,
  ArrowRight,
  Boxes,
  LayoutDashboard,
  Package,
  ShoppingCart,
  TrendingUp,
  Loader2,
} from "lucide-react";

const BrandingSection = () => {
  return (
    <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0B1120] p-12 text-white">
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />

      <div className="relative z-10">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-2.5">
            <Boxes className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-wider">VENDO</h1>
            <p className="text-xs tracking-[0.3em] text-blue-400">ADMIN</p>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-lg space-y-8">
        <div>
          <h2 className="text-5xl font-bold leading-tight">
            Manage your business <span className="text-blue-500">smarter.</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-slate-400">
            Take control of your business with a powerful and intuitive
            management platform.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LayoutDashboard className="h-5 w-5 text-blue-400" />
              <span className="font-medium">Dashboard Preview</span>
            </div>
            <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
              Live Overview
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Products", value: "1,240", icon: Package },
              { label: "Orders", value: "856", icon: ShoppingCart },
              { label: "Revenue", value: "$12,450", icon: TrendingUp },
              { label: "Growth", value: "+18.5%", icon: TrendingUp },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <item.icon className="mb-3 h-5 w-5 text-blue-400" />
                <p className="text-sm text-slate-400">{item.label}</p>
                <p className="mt-1 text-xl font-bold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="relative z-10 text-sm text-slate-500">
        © 2026 VENDO ADMIN. All rights reserved.
      </p>
    </div>
  );
};

export default BrandingSection;
