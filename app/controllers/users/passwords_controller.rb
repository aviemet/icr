# frozen_string_literal: true

class Users::PasswordsController < Devise::PasswordsController
  # @route GET /users/password/new (new_user_password)
  def new
    render inertia: "Devise/Passwords/New", props: {}
  end

  # @route GET /users/password/edit (edit_user_password)
  def edit
    self.resource = resource_class.new
    set_minimum_password_length
    resource.reset_password_token = params[:reset_password_token]
    render inertia: "Devise/Passwords/Edit", props: {
      reset_password_token: params[:reset_password_token],
    }
  end

  # @route PATCH /users/password (user_password)
  # @route PUT /users/password (user_password)
  def update
    self.resource = resource_class.reset_password_by_token(resource_params)
    if resource.errors.empty?
      resource.unlock_access! if unlockable?(resource)
      AuthenticationEvent.record!(user: resource, event: "password_reset", request: request)
      Auth::SessionRegistry.revoke_all_for!(resource, request: request, reason: "password_reset")
      if Devise.sign_in_after_reset_password
        flash_message = resource.active_for_authentication? ? :updated : :updated_not_active
        set_flash_message!(:notice, flash_message)
        resource.after_database_authentication
        sign_in(resource_name, resource)
        Auth::SessionRegistry.start!(user: resource, request: request, warden_session: session)
      else
        set_flash_message!(:notice, :updated_not_active)
      end
      redirect_to after_resetting_password_path_for(resource)
    else
      set_minimum_password_length
      redirect_to edit_user_password_path(reset_password_token: resource_params[:reset_password_token]),
        alert: resource.errors.full_messages.to_sentence
    end
  end
end
