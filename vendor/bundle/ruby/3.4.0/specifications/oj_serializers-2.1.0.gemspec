# -*- encoding: utf-8 -*-
# stub: oj_serializers 2.1.0 ruby lib

Gem::Specification.new do |s|
  s.name = "oj_serializers".freeze
  s.version = "2.1.0".freeze

  s.required_rubygems_version = Gem::Requirement.new(">= 0".freeze) if s.respond_to? :required_rubygems_version=
  s.metadata = { "changelog_uri" => "https://github.com/ElMassimo/oj_serializers/blob/master/CHANGELOG.md", "homepage_uri" => "https://github.com/ElMassimo/oj_serializers", "rubygems_mfa_required" => "true", "source_code_uri" => "https://github.com/ElMassimo/oj_serializers" } if s.respond_to? :metadata=
  s.require_paths = ["lib".freeze]
  s.authors = ["Maximo Mussini".freeze]
  s.date = "1980-01-02"
  s.description = "oj_serializers leverages the performance of the oj JSON serialization library, and minimizes object allocations, all while provding a similar API to Active Model Serializers.".freeze
  s.email = ["maximomussini@gmail.com".freeze]
  s.homepage = "https://github.com/ElMassimo/oj_serializers".freeze
  s.licenses = ["MIT".freeze]
  s.required_ruby_version = Gem::Requirement.new(">= 2.7.0".freeze)
  s.rubygems_version = "3.6.9".freeze
  s.summary = "A lighter JSON serializer for Ruby Objects in Rails. Easily migrate away from Active Model Serializers.".freeze

  s.installed_by_version = "3.6.9".freeze

  s.specification_version = 4

  s.add_runtime_dependency(%q<oj>.freeze, [">= 3.14.0".freeze])
end
