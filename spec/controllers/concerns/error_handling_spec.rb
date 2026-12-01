require "rails_helper"

RSpec.describe ErrorHandling, type: :controller do
  controller(ApplicationController) do
    def show
      exception = ActiveRecord::RecordNotFound.new("Couldn't find Client")
      exception.set_backtrace(Array.new(200) { |index| "/app/path/#{index}.rb:#{index}:in `method_#{index}'" })
      handle_exception(exception, 404)
    end
  end

  before do
    routes.draw { get "show" => "anonymous#show" }
  end

  it "renders the error page without putting development details in the session cookie" do
    user = create(:user, :admin)
    sign_in user

    allow(Rails).to receive(:env).and_return(ActiveSupport::StringInquirer.new("development"))

    get :show

    expect(response).to have_http_status(:not_found)
    expect_inertia.to render_component "Errors/Show"
    expect(inertia.props[:server_error]).to include(
      "message" => "Couldn't find Client",
      "class" => "ActiveRecord::RecordNotFound",
    )
    expect(inertia.props[:server_error][:backtrace].size).to eq(200)
    expect(flash[:server_error]).to be_blank
    expect(session.to_hash.except("session_id", "warden.user.user.key", "_csrf_token").to_json.bytesize).to be < 2_048
  end
end
