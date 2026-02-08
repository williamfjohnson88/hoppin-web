import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  User,
  Radio,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ModerationActions } from "@/components/moderation/ModerationActions";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; page?: string }>;
}

export default async function ModerationPage({ searchParams }: PageProps) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const resolvedParams = await searchParams;
  const statusFilter = resolvedParams.status || "PENDING";
  const page = Math.max(1, parseInt(resolvedParams.page || "1", 10));
  const limit = 20;
  const skip = (page - 1) * limit;

  // Build where clause
  const where: Record<string, unknown> = {};
  if (["PENDING", "REVIEWED", "RESOLVED", "DISMISSED"].includes(statusFilter)) {
    where.status = statusFilter;
  }

  // Fetch reports and stats in parallel
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [reports, totalFiltered, pendingCount, resolvedToday, totalReports] =
    await Promise.all([
      prisma.report.findMany({
        where,
        include: {
          reporter: {
            select: {
              id: true,
              username: true,
              displayName: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.report.count({ where }),
      prisma.report.count({ where: { status: "PENDING" } }),
      prisma.report.count({
        where: {
          status: "RESOLVED",
          updatedAt: { gte: todayStart },
        },
      }),
      prisma.report.count(),
    ]);

  const totalPages = Math.ceil(totalFiltered / limit);

  function getTargetIcon(type: string) {
    switch (type) {
      case "user":
        return User;
      case "stream":
        return Radio;
      case "message":
        return MessageSquare;
      default:
        return AlertTriangle;
    }
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case "PENDING":
        return (
          <Badge variant="warning" size="sm">
            <Clock className="h-3 w-3" />
            Pending
          </Badge>
        );
      case "REVIEWED":
        return (
          <Badge variant="default" size="sm">
            <Eye className="h-3 w-3" />
            Reviewed
          </Badge>
        );
      case "RESOLVED":
        return (
          <Badge variant="success" size="sm">
            <CheckCircle2 className="h-3 w-3" />
            Resolved
          </Badge>
        );
      case "DISMISSED":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-zinc-600 px-2 py-0.5 text-xs font-medium text-zinc-400">
            <XCircle className="h-3 w-3" />
            Dismissed
          </span>
        );
      default:
        return null;
    }
  }

  const statuses = ["PENDING", "REVIEWED", "RESOLVED", "DISMISSED"];

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Moderation"
        subtitle="Review reports and manage content"
      />

      {/* Stats row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding className="flex items-center gap-4">
          <div className="rounded-lg bg-amber-500/10 p-2.5">
            <Clock className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-zinc-100">{pendingCount}</p>
            <p className="text-sm text-zinc-400">Pending Reports</p>
          </div>
        </Card>

        <Card padding className="flex items-center gap-4">
          <div className="rounded-lg bg-green-500/10 p-2.5">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-zinc-100">{resolvedToday}</p>
            <p className="text-sm text-zinc-400">Resolved Today</p>
          </div>
        </Card>

        <Card padding className="flex items-center gap-4">
          <div className="rounded-lg bg-zinc-700/50 p-2.5">
            <Shield className="h-5 w-5 text-zinc-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-zinc-100">{totalReports}</p>
            <p className="text-sm text-zinc-400">Total Reports</p>
          </div>
        </Card>
      </div>

      {/* Status filter tabs */}
      <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-1">
        {statuses.map((s) => (
          <Link
            key={s}
            href={`/dashboard/moderation?status=${s}&page=1`}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              statusFilter === s
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {s.charAt(0) + s.slice(1).toLowerCase()}
            {s === "PENDING" && pendingCount > 0 && (
              <span className="ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500/20 px-1.5 text-xs font-bold text-amber-500">
                {pendingCount}
              </span>
            )}
          </Link>
        ))}
      </div>

      {/* Reports table */}
      {reports.length === 0 ? (
        <Card padding>
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <div className="rounded-full bg-zinc-800 p-3">
              <Shield className="h-6 w-6 text-zinc-500" />
            </div>
            <p className="text-sm font-medium text-zinc-300">
              No {statusFilter.toLowerCase()} reports
            </p>
            <p className="text-xs text-zinc-500">
              {statusFilter === "PENDING"
                ? "All caught up! No new reports to review."
                : `No reports with ${statusFilter.toLowerCase()} status.`}
            </p>
          </div>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-800">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-950">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Reporter
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Reason
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {reports.map((report) => {
                  const TargetIcon = getTargetIcon(report.targetType);
                  return (
                    <tr
                      key={report.id}
                      className="bg-zinc-900/50 transition-colors hover:bg-zinc-900"
                    >
                      {/* Reporter */}
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2">
                          {report.reporter.image ? (
                            <img
                              src={report.reporter.image}
                              alt=""
                              className="h-7 w-7 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-400">
                              {(
                                report.reporter.displayName ||
                                report.reporter.username ||
                                "?"
                              ).charAt(0).toUpperCase()}
                            </div>
                          )}
                          <span className="text-sm font-medium text-zinc-200">
                            {report.reporter.displayName ||
                              report.reporter.username ||
                              "Unknown"}
                          </span>
                        </div>
                      </td>

                      {/* Type */}
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <TargetIcon className="h-3.5 w-3.5 text-zinc-500" />
                          <span className="text-sm capitalize text-zinc-300">
                            {report.targetType}
                          </span>
                        </div>
                      </td>

                      {/* Reason */}
                      <td className="px-4 py-3">
                        <p className="text-sm text-zinc-300">{report.reason}</p>
                        {report.details && (
                          <p className="mt-0.5 max-w-xs truncate text-xs text-zinc-500">
                            {report.details}
                          </p>
                        )}
                      </td>

                      {/* Date */}
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-400">
                        {new Date(report.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </td>

                      {/* Status */}
                      <td className="whitespace-nowrap px-4 py-3">
                        {getStatusBadge(report.status)}
                      </td>

                      {/* Actions */}
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <ModerationActions
                          reportId={report.id}
                          currentStatus={report.status}
                          targetType={report.targetType}
                          targetId={report.targetId}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
          <p className="text-sm text-zinc-500">
            Showing {skip + 1}-{Math.min(skip + limit, totalFiltered)} of{" "}
            {totalFiltered} reports
          </p>
          <div className="flex items-center gap-2">
            {page > 1 && (
              <Link
                href={`/dashboard/moderation?status=${statusFilter}&page=${page - 1}`}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Link>
            )}
            <span className="px-2 text-sm text-zinc-400">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={`/dashboard/moderation?status=${statusFilter}&page=${page + 1}`}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
