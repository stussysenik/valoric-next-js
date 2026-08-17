/**
 * @vitest-environment jsdom
 */

import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

describe("Button", () => {
  it("renders with text", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText("Click me")).toBeDefined();
  });

  it("accepts onClick", () => {
    let clicked = false;
    render(
      <Button
        onClick={() => {
          clicked = true;
        }}
      >
        Press
      </Button>,
    );
    fireEvent.click(screen.getByText("Press"));
    expect(clicked).toBe(true);
  });

  it("applies variant class", () => {
    const { container } = render(<Button variant="secondary">Test</Button>);
    const btn = container.querySelector("button");
    expect(btn?.className).toContain("bg-muted");
  });

  it("forwards disabled prop", () => {
    render(<Button disabled>Disabled</Button>);
    const btn = screen.getByText("Disabled") as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });
});

describe("Card", () => {
  it("renders children", () => {
    render(
      <Card>
        <div data-testid="child">Content</div>
      </Card>,
    );
    expect(screen.getByTestId("child")).toBeDefined();
  });

  it("renders CardHeader and CardTitle", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
        </CardHeader>
        <CardContent>Body</CardContent>
      </Card>,
    );
    expect(screen.getByText("Card Title")).toBeDefined();
    expect(screen.getByText("Body")).toBeDefined();
  });

  it("applies className", () => {
    const { container } = render(<Card className="custom-class">Test</Card>);
    const card = container.firstChild as HTMLElement;
    expect(card.className).toContain("custom-class");
  });
});

describe("Badge", () => {
  it("renders with text", () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText("Active")).toBeDefined();
  });

  it("applies variant class", () => {
    const { container } = render(<Badge variant="success">OK</Badge>);
    const badge = container.querySelector("span");
    expect(badge?.className).toContain("text-success");
  });

  it("defaults to default variant", () => {
    const { container } = render(<Badge>Default</Badge>);
    const badge = container.querySelector("span");
    expect(badge?.className).toContain("text-muted-foreground");
  });
});
