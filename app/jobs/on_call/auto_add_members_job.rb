class OnCall::AutoAddMembersJob < ApplicationJob
  queue_as :default

  def perform
    OnCall::Rotation::AutoAdd.call
  end
end
