# frozen_string_literal: true

class Users::InvitationsController < Devise::InvitationsController
  # @route GET /users/invitation/new (new_user_invitation)
  def new
    redirect_to invite_settings_people_path
  end

  # @route GET /users/invitation/accept (accept_user_invitation)
  def edit
    set_minimum_password_length
    resource.invitation_token = params[:invitation_token]
    render inertia: "Devise/Invitations/Edit", props: {
      invitation_token: params[:invitation_token],
    }
  end

  # @route POST /users/invitation (user_invitation)
  def create
    head :forbidden
  end

  # @route PATCH /users/invitation (user_invitation)
  # @route PUT /users/invitation (user_invitation)
  def update
    raw_invitation_token = update_resource_params[:invitation_token]
    self.resource = accept_resource
    invitation_accepted = resource.errors.empty?

    if invitation_accepted
      if resource.class.allow_insecure_sign_in_after_accept &&
          !resource.accepted_invitation_for_provisioned_resource?
        flash_message = resource.active_for_authentication? ? :updated : :updated_not_active
        set_flash_message!(:notice, flash_message)
        resource.after_database_authentication
        sign_in(resource_name, resource)
        Auth::SessionRegistry.start!(user: resource, request: request, warden_session: session)
        AuthenticationEvent.record!(user: resource, event: "invitation_accepted", request: request)
        redirect_to after_accept_path_for(resource)
      else
        set_flash_message!(:notice, :updated_not_active)
        redirect_to new_session_path(resource_name)
      end
    else
      resource.invitation_token = raw_invitation_token
      redirect_to accept_user_invitation_path(invitation_token: raw_invitation_token),
        alert: resource.errors.full_messages.to_sentence
    end
  end

  protected

  def after_accept_path_for(resource)
    after_sign_in_path_for(resource)
  end
end
