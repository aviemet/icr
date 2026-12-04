module OnCall::AutoAddTrigger
  extend ActiveSupport::Concern

  included do
    after_commit :enqueue_on_call_auto_add
  end

  private

  def enqueue_on_call_auto_add
    return unless on_call_auto_add_relevant?
    return unless Setting.on_call_enabled && Setting.on_call_auto_add_members

    OnCall::AutoAddMembersJob.perform_later
  end

  def on_call_auto_add_relevant?
    true
  end
end
