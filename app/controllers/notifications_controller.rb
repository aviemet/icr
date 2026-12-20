class NotificationsController < ApplicationController
  expose :notification, scope: -> { Notification.where(user: current_user) }

  # @route GET /notifications (notifications)
  def index
    scope = Notification.where(user: current_user).newest_first
    scope = scope.needing_attention if params[:filter] == "attention"

    render inertia: "Notifications/Index", props: {
      notifications: -> { scope.limit(200).render(:persisted) },
      filter: -> { params[:filter] == "attention" ? "attention" : "all" },
      attention_count: -> { Notification.where(user: current_user).needing_attention.count },
    }
  end

  # @route POST /notifications/:id/read (read_notification)
  def read
    notification.mark_read!
    redirect_back_or_to notifications_path
  end

  # @route POST /notifications/:id/acknowledge (acknowledge_notification)
  def acknowledge
    notification.acknowledge!
    redirect_back_or_to notifications_path
  end

  # @route POST /notifications/read_all (read_all_notifications)
  def read_all
    Notification.where(user: current_user, read_at: nil, requires_acknowledgement: false).find_each(&:mark_read!)
    redirect_back_or_to notifications_path
  end
end
