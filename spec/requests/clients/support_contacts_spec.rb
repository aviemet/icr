require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/clients/:client_slug/support_contacts" do
  describe "as an admin" do
    login_user(:admin)

    describe "GET /show" do
      it "renders the natural support page with contact details and documents" do
        client = create(:client)
        support_contact = create(:client_support_contact, client: client)
        create(:phone, contact: support_contact.contact, number: "5105550100")
        document = create(:document, documentable: support_contact)

        get client_support_contact_url(client, support_contact)

        expect_inertia.to render_component "Clients/SupportContacts/Show"
        props = inertia.props[:support_contact]
        expect(props[:id]).to eq(support_contact.id)
        expect(props[:client][:slug]).to eq(client.slug)
        expect(props[:person][:contact][:phones].pluck(:number)).to eq(["5105550100"])
        expect(props[:documents].pluck(:id)).to eq([document.id])
      end

      it "404s for another client's support contact" do
        client = create(:client)
        other_support_contact = create(:client_support_contact, client: create(:client))

        get client_support_contact_url(client, other_support_contact)

        expect(response).to have_http_status(:not_found)
      end
    end

    describe "GET /new" do
      it "renders the new form" do
        client = create(:client)

        get new_client_support_contact_url(client)

        expect_inertia.to render_component "Clients/SupportContacts/New"
        expect(inertia.props[:client][:slug]).to eq(client.slug)
      end
    end

    describe "GET /edit" do
      it "renders the edit form for the support contact" do
        client = create(:client)
        support_contact = create(:client_support_contact, client: client)

        get edit_client_support_contact_url(client, support_contact)

        expect_inertia.to render_component "Clients/SupportContacts/Edit"
        expect(inertia.props[:support_contact][:id]).to eq(support_contact.id)
      end
    end

    describe "POST /create" do
      it "creates a support contact and redirects to its page" do
        client = create(:client)

        expect {
          post client_support_contacts_url(client), params: {
            support_contact: {
              relationship: "family",
              priority: 1,
              is_emergency: true,
              person_attributes: {
                first_name: "Pat",
                last_name: "Lee",
                nick_name: "P",
              },
            },
            phone: { number: "555-0100" },
          }
        }.to change(Client::SupportContact, :count).by(1)

        support_contact = client.support_contacts.last
        expect(response).to redirect_to(client_support_contact_url(client, support_contact))
        expect(support_contact.name).to eq("Pat Lee")
        expect(support_contact.person.nick_name).to eq("P")
        expect(support_contact.contact.phones.pluck(:name, :number)).to eq([["Mobile", "555-0100"]])
      end

      it "creates the support contact without a phone when the phone number is blank" do
        client = create(:client)

        post client_support_contacts_url(client), params: {
          support_contact: {
            relationship: "family",
            priority: 1,
            person_attributes: { first_name: "Pat", last_name: "Lee" },
          },
          phone: { number: "" },
        }

        support_contact = client.support_contacts.last
        expect(response).to redirect_to(client_support_contact_url(client, support_contact))
        expect(support_contact.contact.phones).to be_empty
      end
    end

    describe "PATCH /update" do
      it "updates relationship fields and redirects to the support contact page" do
        client = create(:client)
        support_contact = create(:client_support_contact, client: client, notes: "Old note")

        patch client_support_contact_url(client, support_contact), params: {
          support_contact: { notes: "Updated note", priority: 2 },
        }

        expect(support_contact.reload.notes).to eq("Updated note")
        expect(support_contact.priority).to eq(2)
        expect(response).to redirect_to(client_support_contact_url(client, support_contact))
      end

      it "persists nested emails and addresses on the person's contact" do
        client = create(:client)
        support_contact = create(:client_support_contact, client: client)
        contact = support_contact.contact

        patch client_support_contact_url(client, support_contact), params: {
          support_contact: {
            person_attributes: {
              id: support_contact.person.id,
              contact_attributes: {
                id: contact.id,
                emails_attributes: [{ name: "Personal", email: "pat@example.com" }],
                addresses_attributes: [{ name: "Home", address: "12 Oak St", city: "Oakland", region: "CA", postal: "94601" }],
              },
            },
          },
        }

        contact.reload
        expect(contact.emails.pluck(:email)).to eq(["pat@example.com"])
        expect(contact.addresses.pluck(:address)).to eq(["12 Oak St"])
        expect(response).to redirect_to(client_support_contact_url(client, support_contact))
      end
    end

    describe "DELETE /destroy" do
      it "destroys the support contact and returns to the contacts tab" do
        client = create(:client)
        support_contact = create(:client_support_contact, client: client)

        expect {
          delete client_support_contact_url(client, support_contact)
        }.to change(Client::SupportContact, :count).by(-1)

        expect(response).to redirect_to(client_url(client, tab: "contacts"))
      end
    end
  end

  describe "as an attendant who can show the client but cannot update it" do
    def sign_in_attendant_for(client)
      attendant = create(:employee, :employed)
      create(:clients_attendant, client: client, attendant: attendant)
      sign_in create(:user, person: attendant.person)
    end

    it "renders the show page" do
      client = create(:client)
      support_contact = create(:client_support_contact, client: client)
      sign_in_attendant_for(client)

      get client_support_contact_url(client, support_contact)

      expect_inertia.to render_component "Clients/SupportContacts/Show"
      expect(inertia.props[:can_update]).to be(false)
    end

    it "refuses the edit form and updates" do
      client = create(:client)
      support_contact = create(:client_support_contact, client: client, notes: "Keep")
      sign_in_attendant_for(client)

      get edit_client_support_contact_url(client, support_contact)
      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)

      patch client_support_contact_url(client, support_contact), params: { support_contact: { notes: "Changed" } }
      expect(support_contact.reload.notes).to eq("Keep")
    end
  end
end
