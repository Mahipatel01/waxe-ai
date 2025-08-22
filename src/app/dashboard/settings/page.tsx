
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/hooks/use-auth";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import type { Config } from '@/lib/mock-data';
import { Skeleton } from '@/components/ui/skeleton';


export default function SettingsPage() {
  const { user, token } = useAuth();
  const { toast } = useToast();
  
  const [settings, setSettings] = React.useState<Partial<Config>>({});
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);


  const fetchSettings = React.useCallback(async () => {
      if (!token) return;
      setIsLoading(true);
      try {
          const response = await fetch('/api/settings', {
              headers: { 'Authorization': `Bearer ${token}` }
          });
          if (!response.ok) throw new Error('Failed to load settings');
          const data = await response.json();
          setSettings({
            autoCloseEnabled: data.autoCloseEnabled,
            confidenceThreshold: (data.confidenceThreshold || 0) * 100, // Convert to percentage
            slaHours: data.slaHours,
          });
      } catch (error: any) {
          toast({ variant: 'destructive', title: 'Error', description: error.message });
      } finally {
          setIsLoading(false);
      }
  }, [token, toast]);

  React.useEffect(() => {
    if (user?.role === 'admin') {
      fetchSettings();
    }
  }, [user, fetchSettings]);


  const handleSave = async () => {
    setIsSaving(true);
    try {
        const payload = {
            ...settings,
            confidenceThreshold: (settings.confidenceThreshold || 0) / 100, // Convert back to decimal
        };
        const response = await fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(payload),
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to save settings');
        }
        toast({
            title: "Settings Saved!",
            description: "Your new settings have been applied.",
        });
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setIsSaving(false);
    }
  }

  if (user?.role !== 'admin') {
      return (
          <div className="flex flex-col items-center justify-center h-full text-center">
              <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center justify-center gap-2"><AlertTriangle className="text-destructive"/> Access Denied</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>You do not have permission to view this page. Please contact an administrator.</p>
                </CardContent>
              </Card>
          </div>
      );
  }

  if (isLoading) {
    return (
        <>
            <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
             <div className="grid gap-6 mt-4">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-24" />
                        <Skeleton className="h-4 w-48" />
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                    <CardFooter className="border-t px-6 py-4">
                        <Skeleton className="h-10 w-20" />
                    </CardFooter>
                </Card>
            </div>
        </>
    )
  }

  return (
    <>
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
      </div>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>AI Agent</CardTitle>
            <CardDescription>
              Configure the behavior of the AI agent.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="auto-close-switch" className="flex flex-col space-y-1">
                <span>Auto-close Tickets</span>
                <span className="font-normal leading-snug text-muted-foreground">
                  Enable the AI agent to automatically close tickets if it's confident in the answer.
                </span>
              </Label>
              <Switch 
                id="auto-close-switch" 
                checked={settings.autoCloseEnabled}
                onCheckedChange={(checked) => setSettings(s => ({...s, autoCloseEnabled: checked}))}
                disabled={isSaving}
              />
            </div>

            <div className="space-y-2">
                <Label htmlFor="confidence-threshold">Confidence Threshold</Label>
                 <p className="text-sm text-muted-foreground">
                    Set the confidence level required for the AI to auto-close a ticket (e.g., 95 means 95% confident).
                 </p>
                <div className="flex items-center gap-4">
                    <Slider 
                        id="confidence-threshold" 
                        value={[settings.confidenceThreshold || 0]} 
                        onValueChange={(value) => setSettings(s => ({...s, confidenceThreshold: value[0]}))}
                        max={100} 
                        step={5} 
                        className="flex-1" 
                        disabled={isSaving}
                    />
                    <span className="w-12 text-right">{settings.confidenceThreshold}%</span>
                </div>
            </div>

             <div className="space-y-2">
                <Label htmlFor="sla-hours">SLA Hours</Label>
                 <p className="text-sm text-muted-foreground">
                    Set the maximum number of hours for a ticket to be resolved before it breaches the SLA.
                 </p>
                <Input 
                    id="sla-hours" 
                    type="number" 
                    value={settings.slaHours || 24}
                    onChange={(e) => setSettings(s => ({...s, slaHours: Number(e.target.value)}))}
                    className="max-w-xs" 
                    disabled={isSaving}
                />
            </div>

          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <Button onClick={handleSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 animate-spin"/>}
                {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}
