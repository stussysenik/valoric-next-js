import { Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatCurrency } from "@/lib/utils";
import type { Product } from "@/lib/types";

const CATEGORY_LABELS: Record<string, string> = {
  template: "Template",
  compiler: "Compiler",
  compute: "Compute",
};

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const isPopular = product.popular;
  const isCompute = product.category === "compute";

  return (
    <Card
      className={cn(
        "group relative flex flex-col transition-all duration-300 hover:border-primary/50",
        isPopular && "ring-2 ring-primary/50",
      )}
    >
      {isPopular && (
        <div className="absolute -top-3 left-6">
          <Badge
            variant="primary"
            className="bg-primary text-primary-foreground shadow-lg shadow-primary/30"
          >
            Popular
          </Badge>
        </div>
      )}

      <CardContent className="flex flex-1 flex-col gap-5 p-6">
        {/* Category + Price row */}
        <div className="flex items-start justify-between">
          <Badge variant="default" className="capitalize">
            {CATEGORY_LABELS[product.category] ?? product.category}
          </Badge>
          <div className="text-right">
            <span className="text-2xl font-bold tracking-tight">
              {formatCurrency(product.price, product.currency)}
            </span>
            {!isCompute && (
              <p className="text-xs text-muted-foreground mt-0.5">one-time</p>
            )}
          </div>
        </div>

        {/* Name + Description */}
        <div>
          <h3 className="text-xl font-semibold tracking-tight mb-2">
            {product.name}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {product.description}
          </p>
        </div>

        {/* Features */}
        <ul className="flex flex-col gap-2 flex-1">
          {product.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-sm">
              <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
              <span className="text-muted-foreground">{feature}</span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Button
          variant={isPopular ? "primary" : isCompute ? "secondary" : "outline"}
          size="lg"
          className="w-full mt-2"
        >
          {isCompute ? "Get Started" : "Buy Now"}
        </Button>
      </CardContent>
    </Card>
  );
}
