Rails.application.routes.draw do
  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  root "pages#dashboard"

  scope :error do
    match "/:status", to: "errors#show", as: :error, via: :all
  end

  match "/404", to: "errors#show", defaults: { status: 404 }, via: :all
  match "/500", to: "errors#show", defaults: { status: 500 }, via: :all
  match "/422", to: "errors#show", defaults: { status: 422 }, via: :all
  match "/403", to: "errors#show", defaults: { status: 403 }, via: :all
  match "/503", to: "errors#show", defaults: { status: 503 }, via: :all

  # CONCERNS #

  concern :schedulable do
    member do
      get "schedule"
    end
  end

  # DEVISE PATHS #

  devise_for(
    :users,
    controllers: {
      sessions: "users/sessions",
    },
    path: "/",
    path_names: {
      sign_in: "login",
      sign_out: "logout",
    },
    only: [:sessions],
  )

  devise_scope :user do
    post "login/two_factor", to: "users/sessions#two_factor", as: :two_factor_user_session
    post "login/webauthn/options", to: "users/webauthn_sessions#options", as: :webauthn_options_user_session
    post "login/webauthn", to: "users/webauthn_sessions#create", as: :webauthn_user_session
    post "login/magic_link", to: "users/magic_links#create", as: :user_magic_link
    get "login/magic_link/:token", to: "users/magic_links#show", as: :consume_user_magic_link
  end

  devise_for(
    :users,
    controllers: {
      passwords: "users/passwords",
      unlocks: "users/unlocks",
      confirmations: "users/confirmations",
      invitations: "users/invitations",
    },
    skip: [:sessions, :registrations],
  )

  # SETTINGS PATHS #

  get "settings/general", to: "settings#show"
  namespace :settings do
    get "", to: "landings#show"
    resource :calendars, path: :calendar, only: [:show, :update], as: :calendar
    resources :service_types, path: "calendar/service_types", param: :slug, only: [:index, :create, :update, :destroy]
    get "calendar/scheduling_alerts", to: "calendar_scheduling_alerts#show", as: :calendar_scheduling_alerts
    match "calendar/scheduling_alerts", to: "calendar_scheduling_alerts#update", via: [:patch, :put]
    resources :event_categories, path: "calendar/event_categories", param: :slug, only: [:index, :create, :update, :destroy]
    resources :people, param: :slug, except: [:new, :create] do
      member do
        post "invite", to: "people/invites#create_for_person", as: :invite
        post "invite/resend", to: "people/invites#resend", as: :resend_invite
        post "administrator", to: "people/administrators#create", as: :administrator
        delete "administrator", to: "people/administrators#destroy"
      end
    end
    resource :company, only: [:show, :update] do
      resource :square_logo, only: [:create, :destroy], module: :company
      resource :banner_logo, only: [:create, :destroy], module: :company
      resource :sir_template, only: [:create, :destroy], module: :company
    end
    get "company/incident_reports", to: "company/incident_reports#show", as: :company_incident_reports
    match "company/incident_reports", to: "company/incident_reports#update", via: [:patch, :put]
    get "company/service_notes", to: "company/service_notes#show", as: :company_service_notes
    match "company/service_notes", to: "company/service_notes#update", via: [:patch, :put]
    resources :job_titles, param: :slug do
      patch :reorder, on: :collection
    end
    resources :departments, param: :slug do
      patch :reorder, on: :collection
      delete "", action: :destroy, on: :collection
    end
    resources :requirements
    resources :requirement_types
    resources :matching_tags, param: :slug, only: [:index, :create, :update, :destroy]
    resources :isp_templates, param: :slug, only: [:index, :new, :create, :edit, :update, :destroy]
    resources :compliance_form_templates, param: :slug, only: [:index, :show, :update]
    get "payroll", to: redirect("/settings/payroll/schedule")
    scope path: "payroll", as: "payroll" do
      get "schedule", to: "payrolls#schedule"
      match "schedule", to: "payrolls#update_schedule", via: [:patch, :put]
      get "overtime", to: "payrolls#overtime"
      match "overtime", to: "payrolls#update_overtime", via: [:patch, :put]
      get "ihss", to: "payrolls#ihss"
      match "ihss", to: "payrolls#update_ihss", via: [:patch, :put]
      get "evv", to: "evv#show"
      match "evv", to: "evv#update", via: [:patch, :put]
    end
    get "notifications", to: "notifications#show"
    match "notifications", to: "notifications#update", via: [:patch, :put]
    get "medications", to: "medications#show"
    match "medications", to: "medications#update", via: [:patch, :put]
    resources :pharmacies, only: [:create, :update, :destroy]
    get "security", to: redirect("/settings/security/authentication")
    scope path: "security", as: "security" do
      get "authentication", to: "securities#authentication"
      match "authentication", to: "securities#update_authentication", via: [:patch, :put]
      get "audit", to: "securities#audit"
    end
    get "user", to: redirect("/settings/user/appearance")
    scope path: "user", as: "user" do
      get "appearance", to: "users#appearance"
      get "security", to: "users#security"
      get "sessions", to: "users#sessions"
      get "notifications", to: "users#notifications"
      match "notifications", to: "users#update_notifications", via: [:patch, :put]
    end
    resource :user_password, only: [:update], controller: "passwords", path: "user/password", as: :account_password
    get "user/force_password", to: "force_passwords#edit", as: :edit_force_password
    match "user/force_password", to: "force_passwords#update", via: [:patch, :put], as: :force_password
    delete "user/sessions", to: "user_sessions#destroy_all", as: :user_sessions_bulk
    resources :user_sessions, only: [:destroy], controller: "user_sessions", path: "user/sessions"
    resource :user_totp, only: [:create, :destroy], controller: "totp_credentials", path: "user/totp" do
      post :confirm, on: :collection
    end
    resources :user_webauthn, only: [:create, :destroy], controller: "webauthn_credentials", path: "user/webauthn", as: :user_webauthn do
      post :options, on: :collection
    end
    resources :user_recovery_codes, only: [:create], controller: "recovery_codes", path: "user/recovery_codes"
    resources :overtime_exemptions, only: [:create, :update]
    get "on_call", to: "on_call#show", as: :on_call
    match "on_call", to: "on_call#update", via: [:patch, :put]
    resources :on_call_shifts, path: "on_call/shifts", controller: "on_call/shifts", only: [:create, :update, :destroy]

    namespace :people do
      scope "/:person_slug" do
        patch "security/password", to: "securities#update_password", as: :security_password
        patch "security/force_password_reset", to: "securities#force_password_reset", as: :security_force_password_reset
        delete "security/sessions/:id", to: "securities#revoke_session", as: :security_session
        delete "security/sessions", to: "securities#revoke_sessions", as: :security_sessions
        delete "security/two_factor", to: "securities#clear_two_factor", as: :security_two_factor
        patch "security/two_factor_grace", to: "securities#restart_two_factor_grace", as: :security_two_factor_grace
      end
    end
  end
  resource :settings, only: [:update]

  namespace :on_call do
    resource :schedule, only: [:show]
    resources :log_entries, path: "log", only: [:index, :show, :new, :create, :edit, :update] do
      member do
        post :escalate
      end
    end
  end

  # RESOURCEFUL PATHS #

  get "documents/:id/download", to: "documents/downloads#show", as: :document_download
  get "documents/:document_id/versions/:id/download", to: "documents/downloads#version", as: :document_version_download

  resources :shift_scheduling_notices, only: [] do
    member do
      get :acknowledge
      post :acknowledge
    end
  end

  resources :shifts, only: [:show] do
    resource :note, only: [:show, :update], controller: "shift_notes"
  end

  resources :clients, param: :slug, concerns: :schedulable do
    member do
      get :face_sheet, to: "clients/face_sheets#show"
    end
    resources :support_contacts, controller: "clients/support_contacts", only: [:new, :create, :show, :edit, :update, :destroy] do
      resources :documents, controller: "clients/support_contact_documents", only: [:create, :destroy] do
        member do
          post :versions, action: :create_version
        end
      end
    end
    resources :allergies, controller: "clients/allergies", only: [:create, :update, :destroy]
    resources :links, controller: "clients/links", only: [:create, :update, :destroy]
    resources :diagnoses, controller: "clients/diagnoses", only: [:create, :update, :destroy]
    resources :prescriptions, controller: "clients/prescriptions", only: [:create, :update, :destroy] do
      member do
        post :discontinue
        post :change_order
      end
      resource :schedule, controller: "clients/prescription_schedules", only: [:update]
      resources :inventory_entries, controller: "clients/prescription_inventory_entries", only: [:create]
    end
    member do
      get :mar_pdf, to: "clients/mar_exports#show"
      get :controlled_ledger_pdf, to: "clients/mar_exports#controlled_ledger"
    end
    resources :hospital_visits, controller: "clients/hospital_visits", only: [:create, :update, :destroy]
    resources :appointments, controller: "clients/appointments", only: [:create, :update, :destroy]
    resources :isps, controller: "clients/isps", only: [:create, :update, :destroy]
    resources :service_logs, controller: "clients/service_logs", only: [:create, :update, :destroy]
    resource :sop_guide, controller: "clients/sop_guides", only: [:update]
    resources :enrollments, controller: "clients/enrollments", only: [:create, :update, :destroy]
    resources :managers, controller: "clients/managers", only: [:create, :update, :destroy]
    resources :attendants, controller: "clients/attendants", only: [:create, :update, :destroy]
    resource :attendant_colors, controller: "clients/attendant_colors", only: [:update]
    resources :doctors, controller: "clients/doctors", only: [:create, :destroy]
    resources :documents, controller: "clients/documents", only: [:create, :destroy] do
      member do
        post :versions, action: :create_version
      end
    end
    resources :images, controller: "clients/images", only: [:create, :destroy]
    resource :portrait, controller: "clients/portraits", only: [:create, :destroy]
    resources :trainings, controller: "clients/trainings", only: [:create, :update, :destroy]
    resources :compliance_form_submissions, controller: "clients/compliance_form_submissions", only: [:create]
    resource :health_passport, controller: "clients/health_passports", only: [:update]
    resource :emergency_plan, controller: "clients/emergency_plans", only: [:update]
    member do
      get :health_passport, to: "clients/health_passports#show_pdf", as: :health_passport_pdf
      get :emergency_plan, to: "clients/emergency_plans#show_pdf", as: :emergency_plan_pdf
      get :emergency_plan_card, to: "clients/emergency_plans#card_pdf"
    end
    resources :shift_templates, controller: "clients/shift_templates", only: [:new, :create, :edit, :update, :destroy] do
      post :apply, on: :member
      post :preview, on: :member
    end
  end

  scope "/employees" do
    resources :trainings, path: "trainings" do
      member do
        put :status, action: :update_status
      end
    end
    resources :interviews, path: "interviews" do
      resources :interview_notes, only: [:create, :update, :destroy]
    end
    resources :applicants, only: [:index, :new, :show], param: :slug do
      member do
        get :status
        put :status, action: :update_status
      end
    end
  end

  resources :employees, param: :slug, concerns: :schedulable do
    member do
      get :status
      put :status, action: :update_status
      delete :pending_termination, action: :destroy_pending_termination
    end
    resources :emergency_contacts, controller: "employees/emergency_contacts", only: [:create, :update, :destroy]
    resources :references, controller: "employees/references", only: [:create, :update, :destroy]
    resources :credentials, controller: "employees/credentials", only: [:create, :update, :destroy]
    resource :matching_tags, controller: "employees/matching_tags", only: [:update]
    resources :clearances, controller: "employees/clearances", only: [:create, :update, :destroy]
    resources :identifications, controller: "employees/identifications", only: [:create, :update, :destroy] do
      resources :documents, controller: "employees/identification_documents", only: [:create, :destroy] do
        member do
          post :versions, action: :create_version
        end
      end
    end
    resources :managers, controller: "employees/managers", only: [:create, :update, :destroy]
    resources :client_attendants, controller: "employees/client_attendants", only: [:create, :update, :destroy]
    resources :client_managers, controller: "employees/client_managers", only: [:create, :update, :destroy]
    resources :trainings, controller: "employees/trainings", only: [:create, :update, :destroy]
    resources :documents, controller: "employees/documents", only: [:create, :destroy] do
      member do
        post :versions, action: :create_version
      end
    end
    resources :images, controller: "employees/images", only: [:create, :destroy]
    resources :offers, controller: "employees/offers", only: [:create, :update, :destroy]
  end

  resources :households, param: :slug, concerns: :schedulable do
    resources :memberships, controller: "households/memberships", only: [:create, :update]
    resources :compliance_form_submissions, controller: "households/compliance_form_submissions", only: [:create]
    resources :shift_templates, controller: "households/shift_templates", only: [:new, :create, :edit, :update, :destroy] do
      post :apply, on: :member
      post :preview, on: :member
    end
  end

  resources :caseloads, only: [:index, :create, :update]

  resources :time_off_requests, path: "time_off", only: [:index, :new, :create, :show] do
    collection do
      get :pending
      get :history
    end
    member do
      get :conflicts
      post :approve
      post :deny
      post :cancel
    end
  end

  scope path: "payroll" do
    get "/", to: "pay_periods#index", as: :payroll_periods
    get "mine", to: "pay_periods#mine", as: :my_payroll_periods

    resources :periods, controller: "pay_periods", only: [:show], param: :slug do
      member do
        get :close
        post :finalize
        get :export
        get :clients
        get "clients/:client_slug", action: :client, as: :client
        get :ihss, action: :ihss
        get "ihss/clients/:client_slug", action: :ihss_client, as: :ihss_client
        post "ihss/clients/:client_slug/preview", action: :preview_ihss_weekly, as: :ihss_client_preview
        match "ihss/clients/:client_slug", action: :update_ihss, via: [:patch, :put]
      end
      post :adjustments, on: :member, action: :create_adjustment, as: :adjustments
      get "employees/:employee_slug", to: "timesheets#employee_review", as: :employee_review
    end

    resources :timesheets, only: [:show, :new, :edit, :create, :update, :destroy] do
      member do
        post :approve
        post :unapprove
      end

      collection do
        post :bulk_approve
      end
    end

    resources :shifts, only: [], controller: "payroll/shifts" do
      member do
        post :approve
        post :unapprove
        patch :ihss, action: :update_ihss
        patch :mileage, action: :update_mileage
        patch :service_type, action: :update_service_type
      end
      collection do
        post :bulk_approve
      end
    end
  end

  resources :vendors, param: :slug

  resource :step_up, only: [:show, :create] do
    post :options
  end

  resources :notifications, only: [:index] do
    member do
      post :read
      post :acknowledge
    end
    collection do
      post :read_all
    end
  end

  get "operations", to: "operations#show", as: :operations

  get "med_pass", to: "mar/med_passes#show", as: :med_pass
  get "mar", to: "mar/oversight#index", as: :mar_oversight
  namespace :mar do
    resources :administrations, only: [:show, :create] do
      member do
        post :void
        post :follow_up
      end
    end
    resources :doses, only: [] do
      member do
        post :review
        post :incident
      end
    end
    resources :counts, only: [:create]
    resources :count_lines, only: [] do
      member do
        post :resolve
        post :incident
      end
    end
  end

  resources :incident_reports do
    member do
      post :finalize
      post :escalate_to_sir
      get :sir_export, to: "incident_reports/sir_exports#show"
    end
  end

  namespace :compliance do
    resources :form_submissions, only: [:index, :show, :edit, :update] do
      member do
        post :submit
        post :close
      end
      resources :corrective_actions, only: [:create, :update] do
        member do
          post :close
        end
      end
    end
  end

  get "reports/history", to: "report_requests#index", as: :report_history
  resources :report_definitions, only: [:index, :show], path: "reports", param: :slug
  resources :report_requests, only: [:create], path: "report_requests" do
    member do
      get :download
    end
  end

  get "clock", to: "clock_entries#index", as: :clock
  post "clock/entries", to: "clock_entries#create", as: :clock_entries
  patch "clock/shifts/:shift_id/clock_out", to: "clock_entries#clock_out", as: :clock_out_shift
  post "clock/shifts/:shift_id/missed_visit", to: "clock_entries#missed_visit", as: :missed_visit_shift
  patch "clock/entries/:id/note", to: "clock_entries#update_note", as: :note_clock_entry

  get "evv", to: "evv/review#index", as: :evv_review
  patch "evv/:id/reconcile", to: "evv/review#reconcile", as: :reconcile_evv_entry
  post "evv/shifts/:shift_id/entry", to: "evv/review#create", as: :evv_shift_entry

  resources :doctors, param: :slug

  draw(:api)

  authenticate :user, ->(user) { user.admin? } do
    mount Flipper::UI.app(Flipper) => "/admin/flipper"
  end

  if Rails.env.local?
    namespace :dev do
      resource :acts_as, only: [:create, :destroy], controller: "acts_as" do
        get :candidates, on: :collection
      end
    end
  end
end
