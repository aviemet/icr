class Settings::PeopleController < ApplicationController
  include SettingsAccess
  include Searchable

  expose :people, -> { search(Person.includes_associated) }
  expose :person, id: ->{ params[:slug] }, scope: ->{ Person.includes_associated }, find_by: :slug

  sortable_fields %w[email active first_name last_name number]

  strong_params :person, permit: [:first_name, :last_name, :middle_name, :nick_name, :dob]

  # @route GET /settings/people (settings_people)
  def index
    authorize people

    paginated_people = paginate(people, :people)

    render inertia: "Settings/People/Index", props: {
      people: -> { paginated_people.render(:index) },
      pagination: -> { {
        count: people.count,
        **pagination_data(paginated_people)
      } },
    }
  end

  # @route GET /settings/people/:slug (settings_person)
  def show
    authorize person

    linked_user = person.user
    props = {
      person: -> { person.render(:show) },
      can_grant_administrator: -> { administrator_grantable?(linked_user) },
    }

    if current_user.has_role?(:admin)
      if linked_user.present?
        props[:account_security] = -> {
          {
            user_id: linked_user.id,
            email: linked_user.email,
            invitation_pending: linked_user.invitation_pending?,
            force_password_reset: linked_user.force_password_reset?,
            totp_enrolled: linked_user.totp_credential&.confirmed? == true,
            two_factor_enforcement: Auth::TwoFactor.enforcement(linked_user),
            webauthn_credentials: WebauthnCredentialSerializer.many(linked_user.webauthn_credentials.order(:created_at)),
            sessions: UserSessionSerializer.many(linked_user.user_sessions.active.order(last_seen_at: :desc)),
            authentication_events: AuthenticationEventSerializer.many(
              linked_user.authentication_events.order(created_at: :desc).limit(50),
            ),
          }
        }
      else
        props[:login_invite] = -> {
          {
            prefill_email: person.contact&.primary_email&.email,
          }
        }
      end
    end

    render inertia: "Settings/People/Show", props: props
  end

  # @route GET /settings/people/:slug/edit (edit_settings_person)
  def edit
    authorize person

    render inertia: "Settings/People/Edit", props: {
      person: person.render(:form_data)
    }
  end

  # @route PATCH /settings/people/:slug (settings_person)
  # @route PUT /settings/people/:slug (settings_person)
  def update
    authorize person
    if person.update(person_params)
      redirect_to settings_person_path(person), notice: t("templates.controllers.notices.updated", model: "Person")
    else
      redirect_to edit_settings_person_path(person), inertia: { errors: person.errors }
    end
  end

  # @route DELETE /settings/people/:slug (settings_person)
  def destroy
    authorize person
    person.destroy!
    redirect_to settings_people_path, notice: t("templates.controllers.notices.destroyed", model: "Person")
  end

  private

  def administrator_grantable?(linked_user)
    policy(:admin_security).update? &&
      person.employee.present? &&
      linked_user.present? &&
      !linked_user.has_role?(:admin)
  end
end
