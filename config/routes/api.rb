namespace :api do
  resources :users, only: [:update]
  patch "users/:id/update_table_preferences" => "users#update_table_preferences", as: :update_table_preferences
  patch "users/:id/update_user_preferences" => "users#update_user_preferences", as: :update_user_preferences

  resources :categories, only: [:create, :update, :destroy], param: :slug
  resources :service_types, only: [:index], param: :slug

  resources :spotlights, only: [:index]

  resources :calendar_events, only: [:create, :update, :destroy]
  resource :schedule_alerts, only: [:create]
  resources :shift_combine_offers, only: [:index]
  resources :shift_combines, only: [:create]

  scope :options do
    [:employees, :clients, :job_titles, :departments, :doctors, :service_types, :vendors, :incident_reports].each do |model|
      get model.to_s => "#{model}#options", as: "#{model}_options"
    end
    get "categories/:category_type" => "categories#options", as: "category_options"

    scope :locales do
      get "currencies" => "locales#currencies", as: :currencies
      get "timezones" => "locales#timezones", as: :timezones
      get "languages" => "locales#languages", as: :languages
      get "pay_periods" => "locales#pay_periods", as: :pay_periods
    end
  end

  scope :clients do
    get ":slug/schedule" => "clients#schedule", param: :slug, as: "client_schedule"
    get ":slug/schedule/coverage" => "clients#schedule_coverage", param: :slug, as: "client_schedule_coverage"
    get ":slug/attendant_options" => "clients#attendant_options", param: :slug, as: "client_attendant_options"
  end

  scope :employees do
    get ":slug/schedule" => "employees#schedule", param: :slug, as: "employee_schedule"
  end

  scope :households do
    get ":slug/schedule" => "households#schedule", param: :slug, as: "household_schedule"
    get ":slug/schedule/coverage" => "households#schedule_coverage", param: :slug, as: "household_schedule_coverage"
  end
end
