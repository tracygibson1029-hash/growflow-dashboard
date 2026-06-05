import * as metricsRepo from '../db/queries/metrics.js';

export async function getAnalyticsSummary(clientId: string, campaignId?: string) {
  // Get metrics for the last 30 days
  const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const to = new Date().toISOString().split('T')[0];

  let metrics;
  if (campaignId) {
    metrics = await metricsRepo.getMetricsByCampaign(campaignId, from, to);
  } else {
    // In a full implementation, aggregate across campaigns
    metrics = [];
  }

  const totalSent = metrics.reduce((s, m) => s + m.connection_requests_sent, 0);
  const totalAccepted = metrics.reduce((s, m) => s + m.connection_requests_accepted, 0);
  const totalReplies = metrics.reduce((s, m) => s + m.replies_received, 0);
  const totalMeetings = metrics.reduce((s, m) => s + m.meetings_booked, 0);

  return {
    total_connections_sent: totalSent,
    total_connections_accepted: totalAccepted,
    total_replies: totalReplies,
    total_meetings_booked: totalMeetings,
    acceptance_rate: totalSent > 0 ? totalAccepted / totalSent : 0,
    reply_rate: totalAccepted > 0 ? totalReplies / totalAccepted : 0,
    meeting_conversion_rate: totalReplies > 0 ? totalMeetings / totalReplies : 0,
  };
}