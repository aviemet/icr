# frozen_string_literal: true

class Users::UnlocksController < Devise::UnlocksController
  # @route GET /users/unlock (user_unlock)
  def show
    self.resource = resource_class.unlock_access_by_token(params[:unlock_token])
    yield resource if block_given?

    if resource.errors.empty?
      set_flash_message! :notice, :unlocked
      respond_with_navigational(resource) { redirect_to after_unlock_path_for(resource) }
    else
      redirect_to new_user_unlock_path, alert: resource.errors.full_messages.to_sentence
    end
  end

  # @route GET /users/unlock/new (new_user_unlock)
  def new
    render inertia: "Devise/Unlocks/New", props: {
      user: {
        email: params[:email],
      },
    }
  end

  # @route POST /users/unlock (user_unlock)
  def create
    self.resource = resource_class.send_unlock_instructions(resource_params)
    yield resource if block_given?

    if successfully_sent?(resource)
      respond_with({}, location: after_sending_unlock_instructions_path_for(resource))
    else
      redirect_to new_user_unlock_path, inertia: { errors: resource.errors }
    end
  end

end
