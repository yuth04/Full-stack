import {
  Laptop,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Props {
  total: number;
  complete: number;
  incomplete: number;
}

export function LaptopSpecificationStats({
  total,
  complete,
  incomplete,
}: Props) {
  const stats = [
    {
      title: "Total Specifications",
      value: total,
      description: "All laptop specifications",
      icon: Laptop,
    },
    {
      title: "Complete",
      value: complete,
      description: "Fully configured laptops",
      icon: CheckCircle2,
    },
    {
      title: "Incomplete",
      value: incomplete,
      description: "Missing specification details",
      icon: AlertCircle,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}