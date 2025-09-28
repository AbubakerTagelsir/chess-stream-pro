'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Calendar, Users, TrendingUp } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
}

function StatsCard({ title, value, icon, change, changeType = 'neutral' }: StatsCardProps) {
  const getChangeColor = () => {
    switch (changeType) {
      case 'positive':
        return 'text-green-600';
      case 'negative':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {change && (
              <p className={`text-sm ${getChangeColor()}`}>
                {change}
              </p>
            )}
          </div>
          <div className="text-blue-500">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface DashboardStatsProps {
  totalGames: number;
  liveGames: number;
  totalVotes: number;
  viewerCount: number;
}

export function DashboardStats({ totalGames, liveGames, totalVotes, viewerCount }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatsCard
        title="Live Games"
        value={liveGames}
        icon={<Trophy className="w-8 h-8" />}
        change={`${totalGames} total`}
        changeType="neutral"
      />
      <StatsCard
        title="Total Votes"
        value={totalVotes}
        icon={<TrendingUp className="w-8 h-8" />}
        change="+12% from yesterday"
        changeType="positive"
      />
      <StatsCard
        title="Current Viewers"
        value={viewerCount}
        icon={<Users className="w-8 h-8" />}
        change="+5% from last hour"
        changeType="positive"
      />
      <StatsCard
        title="Broadcasts Today"
        value={3}
        icon={<Calendar className="w-8 h-8" />}
        change="2 scheduled"
        changeType="neutral"
      />
    </div>
  );
}