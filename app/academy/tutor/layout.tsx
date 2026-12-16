"use client";
import React from "react";
import { usePathname } from "next/navigation";
import { DashboardSquare02Icon, MessageSecureIcon } from "@hugeicons/core-free-icons";

import DashboardLayout from "@/components/layout/DashboardLayout";

const TutorLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();

  if (pathname && pathname.startsWith("/login")) {
    return <>{children}</>;
  }

  const tutorSidebarItems = [
    {
      icon: DashboardSquare02Icon,
      label: "Dashboard",
      path: "/academy/tutor/dashboard",
    },
    {
      icon: DashboardSquare02Icon,
      label: "My Courses",
      path: "/academy/tutor/courses",
    },
    {
      icon: DashboardSquare02Icon,
      label: "Review Queue",
      path: "/academy/tutor/review-queue",
    },
    {
      icon: DashboardSquare02Icon,
      label: "Review History",
      path: "/academy/tutor/review-history",
    },
       {
      icon: MessageSecureIcon,
      label: "Messages",
      path: "/academy/tutor/messages",
    },
  ];

  return (
    <DashboardLayout sidebarItems={tutorSidebarItems}>
      {children}
    </DashboardLayout>
  );
};

export default TutorLayout;
