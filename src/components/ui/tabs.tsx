"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

// Tabs ko main container - multiple tab panels lai hold garxa
const Tabs = TabsPrimitive.Root;

// TabsList - tab buttons haru ko container
// Horizontal row ma tabs dekhauxa
const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className="flex border-b border-gray-200"
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

// TabsTrigger - individual tab button
// Active huda border ra color change hunxa
const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className="px-4 py-2 text-sm font-medium data-[state=active]:text-purple-600 data-[state=active]:border-b-2 data-[state=active]:border-purple-600 text-gray-500 hover:text-gray-700"
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

// TabsContent - tab ko content dekhauxa
// Selected tab ko content matra display hunxa
const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className="p-6"
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
