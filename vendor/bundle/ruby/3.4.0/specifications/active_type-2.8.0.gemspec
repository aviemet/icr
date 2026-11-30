# -*- encoding: utf-8 -*-
# stub: active_type 2.8.0 ruby lib

Gem::Specification.new do |s|
  s.name = "active_type".freeze
  s.version = "2.8.0".freeze

  s.required_rubygems_version = Gem::Requirement.new(">= 0".freeze) if s.respond_to? :required_rubygems_version=
  s.metadata = { "bug_tracker_uri" => "https://github.com/makandra/active_type/issues", "changelog_uri" => "https://github.com/makandra/active_type/blob/master/CHANGELOG.md", "rubygems_mfa_required" => "true", "source_code_uri" => "https://github.com/makandra/active_type" } if s.respond_to? :metadata=
  s.require_paths = ["lib".freeze]
  s.authors = ["Tobias Kraze".freeze, "Henning Koch".freeze]
  s.date = "1980-01-02"
  s.description = "Make any Ruby object quack like ActiveRecord".freeze
  s.email = "tobias.kraze@makandra.de".freeze
  s.homepage = "https://github.com/makandra/active_type".freeze
  s.licenses = ["MIT".freeze]
  s.required_ruby_version = Gem::Requirement.new(">= 2.7.0".freeze)
  s.rubygems_version = "3.6.9".freeze
  s.summary = "Make any Ruby object quack like ActiveRecord".freeze

  s.installed_by_version = "3.6.9".freeze

  s.specification_version = 4

  s.add_development_dependency(%q<bundler>.freeze, [">= 1.5".freeze])
  s.add_development_dependency(%q<rake>.freeze, [">= 0".freeze])
  s.add_runtime_dependency(%q<activerecord>.freeze, [">= 6.1".freeze])
end
