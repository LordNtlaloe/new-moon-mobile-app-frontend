// constants/endpoints.ts
import { API_URL } from "./environment";

export default {
  // Auth endpoints
  login: `${API_URL}/auth/login`,
  register: `${API_URL}/auth/register`,
  logout: `${API_URL}/auth/logout`,
  refresh_token: `${API_URL}/auth/refresh-token`,
  current_user: `${API_URL}/auth/me`,

  // User profile endpoints
  user_profile: `${API_URL}/user/profile`,
  update_profile: `${API_URL}/user/profile`,
  update_profile_picture: `${API_URL}/user/profile/picture`,
  remove_profile_picture: `${API_URL}/user/profile/picture`,

  // Membership endpoints
  my_memberships: `${API_URL}/membership/my-memberships`,
  active_membership: `${API_URL}/membership/active`,
  create_membership: `${API_URL}/membership`,
  cancel_membership: (id: string) => `${API_URL}/membership/${id}/cancel`,
  membership_plans: `${API_URL}/membership-plans`,

  // Workout endpoints
  workouts: `${API_URL}/workouts`,
  workouts_trending: `${API_URL}/workouts/trending`,
  workouts_today: `${API_URL}/workouts/today`,
  workouts_by_type: (type: string) => `${API_URL}/workouts/type/${type}`,
  workouts_by_tier: (tier: string) => `${API_URL}/workouts/tier/${tier}`,

  // Exercise endpoints
  exercises: `${API_URL}/exercises`,
  exercises_by_tier: (tier: string) => `${API_URL}/exercises/tier/${tier}`,

  // Membership info endpoint
  membership_info: `${API_URL}/workouts/membership/info`,

  // Subscription endpoints
  my_subscriptions: `${API_URL}/subscriptions/my-subscriptions`,
  active_subscription: `${API_URL}/subscriptions/active`,
  create_subscription: `${API_URL}/subscriptions`,
  cancel_subscription: (id: string) => `${API_URL}/subscriptions/${id}/cancel`,

  // Payment endpoints
  my_payments: `${API_URL}/payments/my-payments`,
  create_payment: `${API_URL}/payments`,

  // User progress endpoints
  user_progress: `${API_URL}/user-progress`,
  progress_stats: `${API_URL}/user-progress/stats`,
  completed_workouts: `${API_URL}/user-progress/completed`,
  create_progress: `${API_URL}/user-progress`,
  update_progress: (id: string) => `${API_URL}/user-progress/${id}`,
  delete_progress: (id: string) => `${API_URL}/user-progress/${id}`,
};