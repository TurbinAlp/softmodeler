import { describe, it, expect } from "vitest";

describe("@softmodeler/ui-kit exports", () => {
  it("should export all components", async () => {
    const exports = await import("../index.js");

    // Utility
    expect(exports.cn).toBeDefined();

    // Primitives
    expect(exports.Button).toBeDefined();
    expect(exports.buttonVariants).toBeDefined();
    expect(exports.IconButton).toBeDefined();
    expect(exports.Input).toBeDefined();
    expect(exports.Textarea).toBeDefined();

    // Select
    expect(exports.Select).toBeDefined();
    expect(exports.SelectTrigger).toBeDefined();
    expect(exports.SelectContent).toBeDefined();
    expect(exports.SelectItem).toBeDefined();
    expect(exports.SelectValue).toBeDefined();

    // Combobox
    expect(exports.Combobox).toBeDefined();

    // Checkbox, Switch, RadioGroup
    expect(exports.Checkbox).toBeDefined();
    expect(exports.Switch).toBeDefined();
    expect(exports.RadioGroup).toBeDefined();
    expect(exports.RadioGroupItem).toBeDefined();

    // Layout / Feedback
    expect(exports.Tabs).toBeDefined();
    expect(exports.TabsList).toBeDefined();
    expect(exports.TabsTrigger).toBeDefined();
    expect(exports.TabsContent).toBeDefined();

    expect(exports.Accordion).toBeDefined();
    expect(exports.AccordionItem).toBeDefined();
    expect(exports.AccordionTrigger).toBeDefined();
    expect(exports.AccordionContent).toBeDefined();

    expect(exports.Dialog).toBeDefined();
    expect(exports.DialogContent).toBeDefined();
    expect(exports.DialogTrigger).toBeDefined();
    expect(exports.DialogTitle).toBeDefined();

    expect(exports.Popover).toBeDefined();
    expect(exports.PopoverTrigger).toBeDefined();
    expect(exports.PopoverContent).toBeDefined();

    expect(exports.Tooltip).toBeDefined();
    expect(exports.TooltipTrigger).toBeDefined();
    expect(exports.TooltipContent).toBeDefined();
    expect(exports.TooltipProvider).toBeDefined();

    expect(exports.Toast).toBeDefined();
    expect(exports.ToastContainer).toBeDefined();

    expect(exports.Separator).toBeDefined();

    expect(exports.ScrollArea).toBeDefined();
    expect(exports.ScrollBar).toBeDefined();

    // Form helpers
    expect(exports.FormField).toBeDefined();
    expect(exports.FormLabel).toBeDefined();
    expect(exports.FormError).toBeDefined();
  });
});
