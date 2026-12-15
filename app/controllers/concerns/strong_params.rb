require "active_support/concern"

module StrongParams
  extend ActiveSupport::Concern

  CONTACT_ATTRIBUTES = [
    :id,
    {
      addresses_attributes: [
        :id, :name, :address, :address_2, :city, :region, :postal, :country, :notes, :category_id, :_destroy,
      ],
      phones_attributes: [
        :id, :name, :number, :extension, :notes, :category_id, :_destroy,
      ],
      emails_attributes: [
        :id, :name, :email, :notes, :category_id, :_destroy,
      ],
    },
  ].freeze

  class_methods do
    def strong_params(name, options = {}, &)
      param_method_name = :"#{name}_params"

      define_method param_method_name do
        if block_given?
          params.require(name).instance_exec(&)
        elsif options[:permit].present?
          params.require(name).permit(Array(options[:permit]))
        end
      end
    end

  end
end
