
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { auditLogs } from "@/lib/db";
import {
  FileText,
  User,
  Bot,
  MessageSquare,
  Paperclip,
  Tag,
  BookOpen,
  CheckCircle2,
  UserCheck,
  ShieldQuestion,
} from 'lucide-react';
import React from 'react';

const actionIcons: { [key: string]: React.ElementType } = {
    TICKET_CREATED: Paperclip,
    REPLY_SENT: MessageSquare,
    DRAFT_GENERATED: Bot,
    AGENT_CLASSIFIED: Tag,
    KB_RETRIEVED: BookOpen,
    TICKET_CLOSED_BY_AI: CheckCircle2,
    TICKET_AWAITING_HUMAN: UserCheck,
    AI_TRIAGE_FAILED: ShieldQuestion,
    default: FileText,
};

const actorIcons: { [key: string]: React.ElementType } = {
    user: User,
    agent: User,
    system: Bot,
};

export default function AuditLogPage() {
  return (
    <>
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Audit Logs</h2>
      </div>
      <Card className="md:hidden">
         <CardHeader>
          <CardTitle>Activity</CardTitle>
          <CardDescription>
            A log of all actions performed in the system.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
           {auditLogs.map((log) => {
             const Icon = actionIcons[log.action] || actionIcons.default;
             return (
              <Card key={log._id} className="p-4">
                  <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                          <Icon className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-semibold capitalize">{log.action.replace(/_/g, ' ')}</p>
                             <p className="text-sm text-muted-foreground">
                                by <span className="font-medium text-foreground capitalize">{log.actor}</span>
                             </p>
                          </div>
                      </div>
                       <p className="text-xs text-muted-foreground">{new Date(log.timestamp).toLocaleDateString()}</p>
                  </div>
                  <div className="mt-2 pl-8">
                      <p className="text-sm text-muted-foreground">Ticket ID: <span className="font-medium text-foreground">{log.ticketId}</span></p>
                  </div>
              </Card>
             )
            })}
        </CardContent>
      </Card>
      <Card className="hidden md:block">
        <CardHeader>
          <CardTitle>Activity</CardTitle>
          <CardDescription>
            A log of all actions performed in the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Ticket ID</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogs.map((log) => {
                 const Icon = actionIcons[log.action] || actionIcons.default;
                 const ActorIcon = actorIcons[log.actor] || User;
                 return (
                  <TableRow key={log._id}>
                     <TableCell>
                        <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{log.action.replace(/_/g, ' ')}</span>
                        </div>
                    </TableCell>
                    <TableCell>
                       <div className="flex items-center gap-2 capitalize">
                         <ActorIcon className="h-4 w-4 text-muted-foreground" />
                         <span>{log.actor}</span>
                       </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{log.ticketId}</TableCell>
                    <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
                  </TableRow>
                )
               })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
