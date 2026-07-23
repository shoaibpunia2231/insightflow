"use client";

import React, { useState } from "react";
import { User, Bell, Key, Trash2, Eye, ShieldAlert, Sparkles, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import Avatar from "@/components/ui/avatar";

export default function SettingsPage() {
  const toast = useToast();
  const [apiKey, setApiKey] = useState("sk_live_insight_flow_ab7812903cde");
  const [showApiKey, setShowApiKey] = useState(false);

  const generateNewKey = () => {
    const newKey = "sk_live_insight_flow_" + Math.random().toString(36).substring(2, 14);
    setApiKey(newKey);
    toast.success("New developer API key generated successfully.");
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    toast.success("API key copied to clipboard.");
  };

  return (
    <div className="flex flex-col gap-8 w-full text-left">
      {/* Header */}
      <div className="flex flex-col gap-1 select-none">
        <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
          Account Configurations
        </h2>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
          Manage user profiles, developer access tokens, and alerts
        </p>
      </div>

      <Tabs defaultValue="profile">
        <TabList>
          <Tab value="profile">Profile Details</Tab>
          <Tab value="notifications">Notifications</Tab>
          <Tab value="api-keys">Developer APIs</Tab>
        </TabList>

        {/* PROFILE TAB */}
        <TabPanel value="profile">
          <Card className="p-6 flex flex-col gap-6 max-w-2xl">
            <div className="flex flex-col sm:flex-row items-center gap-6 select-none">
              <Avatar name="Faisal Ahmed" size="lg" className="w-16 h-16 border-2 border-indigo-500/25" />
              <div className="flex flex-col gap-1 text-center sm:text-left">
                <span className="font-semibold text-slate-200">Faisal Ahmed</span>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wide">
                  SYSTEM_ADMINISTRATOR
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="First Name" defaultValue="Faisal" />
              <Input label="Last Name" defaultValue="Ahmed" />
              <Input label="Email Address" type="email" defaultValue="faisal@insightflow.ai" disabled />
              <Input label="Workspace Org" defaultValue="InsightFlow Org" disabled />
            </div>

            <div className="flex justify-end select-none">
              <Button onClick={() => toast.success("Profile updated.")} size="sm">
                Save Profile
              </Button>
            </div>
          </Card>
        </TabPanel>

        {/* NOTIFICATIONS TAB */}
        <TabPanel value="notifications">
          <Card className="p-6 flex flex-col gap-6 max-w-2xl select-none">
            <div className="flex flex-col gap-1">
              <h4 className="font-bold text-sm text-slate-250 uppercase tracking-wider">
                Email Dispatch Toggles
              </h4>
              <p className="text-xs text-slate-500 font-semibold">
                Control which updates are triggered directly to your email inbox
              </p>
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-800/80 pt-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-slate-350">Automated Analysis Completes</span>
                  <span className="text-[10px] text-slate-500">Receive alert when CSV documents index and stats compile.</span>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4.5 h-4.5 text-indigo-600 border-slate-700 bg-slate-900 focus:ring-indigo-500/20 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-slate-350">Anomaly Outlier Flags</span>
                  <span className="text-[10px] text-slate-500">Alert me when IQR triggers find column outliers.</span>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4.5 h-4.5 text-indigo-600 border-slate-700 bg-slate-900 focus:ring-indigo-500/20 rounded cursor-pointer"
                />
              </div>
            </div>
          </Card>
        </TabPanel>

        {/* API KEYS TAB */}
        <TabPanel value="api-keys">
          <Card className="p-6 flex flex-col gap-6 max-w-2xl">
            <div className="flex flex-col gap-1 select-none">
              <h4 className="font-bold text-sm text-slate-250 uppercase tracking-wider">
                Developer API Tokens
              </h4>
              <p className="text-xs text-slate-500 font-semibold">
                Use these private keys to upload files and fetch analytics programmatically
              </p>
            </div>

            <div className="flex items-center gap-3 relative">
              <Input
                label="Active developer token"
                type={showApiKey ? "text" : "password"}
                value={apiKey}
                disabled
                className="font-mono text-xs select-all text-slate-400"
              />
              <div className="absolute right-3.5 bottom-2.5 flex items-center gap-1">
                <button
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="p-1 text-slate-500 hover:text-slate-300 rounded"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 select-none">
              <Button variant="outline" size="sm" onClick={copyApiKey} className="border-slate-800">
                Copy Key
              </Button>
              <Button size="sm" onClick={generateNewKey}>
                Regenerate Key
              </Button>
            </div>
          </Card>
        </TabPanel>
      </Tabs>
    </div>
  );
}
