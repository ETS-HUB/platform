"use client";

import React from "react";
import { App } from "antd";
import { usePathname } from "next/navigation";
import {
  AssignmentsIcon,
  CalendarMortarboardFreeIcons,
  Certificate01FreeIcons,
  CheckmarkBadge01FreeIcons,
  DashboardSquare02Icon,
  FolderIcon,
  FolderLibraryIcon,
  Footprints,
  NotebookPen,
  ResourcesAddFreeIcons,
  Users,
} from "@hugeicons/core-free-icons";

import DashboardLayout from "@/components/layout/DashboardLayout";

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();

  if (pathname && pathname.startsWith("/login")) {
    return <>{children}</>;
  }

  const adminSidebarItems = [
    {
      icon: DashboardSquare02Icon,
      label: "Overview",
      path: "/academy/core/admin/overview",
    },
    {
      icon: Users,
      label: "Users",
      path: "/academy/core/admin/users",
    },
    {
      icon: FolderIcon,
      label: "Courses",
      path: "/academy/core/admin/courses",
    },
    {
      icon: CalendarMortarboardFreeIcons,
      label: "Assessment Bank",
      path: "/academy/core/admin/assessment-bank",
    },

    {
      icon: ResourcesAddFreeIcons,
      label: "Assessment Configs",
      path: "/academy/core/admin/configs",
    },
    {
      icon: AssignmentsIcon,
      label: "Assignments",
      path: "/academy/core/admin/assignments",
    },
    {
      icon: FolderLibraryIcon,
      label: "Resources",
      path: "/academy/core/admin/resources",
    },
    {
      icon: CheckmarkBadge01FreeIcons,
      label: "Badges",
      path: "/academy/core/admin/badges",
    },
    {
      icon: Footprints,
      label: "Tracks",
      path: "/academy/core/admin/tracks",
    },
    {
      icon: Certificate01FreeIcons,
      label: "Certificates",
      path: "/academy/core/admin/certificates",
    },
    {
      icon: Footprints,
      label: "Roadmaps",
      path: "/academy/core/admin/roadmaps",
    },
  ];

  return (
    <App>
      <DashboardLayout sidebarItems={adminSidebarItems}>
        {children}
      </DashboardLayout>
    </App>
  );
};

export default AdminLayout;
