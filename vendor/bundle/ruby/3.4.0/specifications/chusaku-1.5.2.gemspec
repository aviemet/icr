# -*- encoding: utf-8 -*-
# stub: chusaku 1.5.2 ruby lib

Gem::Specification.new do |s|
  s.name = "chusaku".freeze
  s.version = "1.5.2".freeze

  s.required_rubygems_version = Gem::Requirement.new(">= 0".freeze) if s.respond_to? :required_rubygems_version=
  s.metadata = { "allowed_push_host" => "https://rubygems.org", "changelog_uri" => "https://github.com/nshki/chusaku", "homepage_uri" => "https://github.com/nshki/chusaku", "source_code_uri" => "https://github.com/nshki/chusaku" } if s.respond_to? :metadata=
  s.require_paths = ["lib".freeze]
  s.authors = ["Nishiki Liu".freeze]
  s.date = "1980-01-02"
  s.description = "Annotate your Rails controllers with route info.".freeze
  s.email = ["hello@nshki.com".freeze]
  s.executables = ["chusaku".freeze]
  s.files = ["bin/chusaku".freeze]
  s.homepage = "https://github.com/nshki/chusaku".freeze
  s.licenses = ["MIT".freeze]
  s.rubygems_version = "4.0.6".freeze
  s.summary = "Annotate your Rails controllers with route info.".freeze

  s.installed_by_version = "3.6.9".freeze

  s.specification_version = 4

  s.add_development_dependency(%q<bundler>.freeze, ["~> 4".freeze])
  s.add_development_dependency(%q<minitest>.freeze, ["~> 5".freeze])
  s.add_development_dependency(%q<rake>.freeze, ["~> 13".freeze])
  s.add_development_dependency(%q<standard>.freeze, ["~> 1".freeze])
  s.add_runtime_dependency(%q<railties>.freeze, [">= 3.0".freeze])
end
