import UIKit

struct Note {
	let id: UUID
	var content: String

	var title: String {
		content
			.split(separator: "\n", maxSplits: 1, omittingEmptySubsequences: true)
			.first
			.map(String.init) ?? "Untitled Note"
	}
}

final class NotesStore {
	private(set) var notes: [Note] = []

	func note(with id: UUID) -> Note? {
		notes.first { $0.id == id }
	}

	@discardableResult
	func save(id: UUID?, content: String) -> UUID? {
		let trimmed = content.trimmingCharacters(in: .whitespacesAndNewlines)
		guard !trimmed.isEmpty else {
			return nil
		}

		if let id, let index = notes.firstIndex(where: { $0.id == id }) {
			notes[index].content = content
			return id
		}

		let newNote = Note(id: id ?? UUID(), content: content)
		notes.insert(newNote, at: 0)
		return newNote.id
	}

	func delete(id: UUID) {
		notes.removeAll { $0.id == id }
	}
}

final class NotesListViewController: UITableViewController {
	private let store: NotesStore

	init(store: NotesStore) {
		self.store = store
		super.init(style: .plain)
	}

	required init?(coder: NSCoder) {
		fatalError("init(coder:) has not been implemented")
	}

	override func viewDidLoad() {
		super.viewDidLoad()
		title = "Notes"
		view.backgroundColor = .systemBackground
		tableView.register(UITableViewCell.self, forCellReuseIdentifier: "NoteCell")

		let newNoteButton = UIBarButtonItem(
			title: "New Note",
			style: .plain,
			target: self,
			action: #selector(addNoteTapped)
		)
		newNoteButton.accessibilityIdentifier = "New Note"
		newNoteButton.accessibilityLabel = "New Note"
		navigationItem.rightBarButtonItem = newNoteButton
	}

	override func viewWillAppear(_ animated: Bool) {
		super.viewWillAppear(animated)
		tableView.reloadData()
	}

	@objc private func addNoteTapped() {
		let editor = NoteEditorViewController(store: store, noteId: nil)
		navigationController?.pushViewController(editor, animated: true)
	}

	override func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
		store.notes.count
	}

	override func tableView(
		_ tableView: UITableView,
		cellForRowAt indexPath: IndexPath
	) -> UITableViewCell {
		let cell = tableView.dequeueReusableCell(withIdentifier: "NoteCell", for: indexPath)
		let note = store.notes[indexPath.row]
		cell.textLabel?.text = note.title
		cell.accessibilityLabel = note.title
		cell.accessibilityIdentifier = "noteCell_\(indexPath.row)"
		cell.accessoryType = .disclosureIndicator
		return cell
	}

	override func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
		tableView.deselectRow(at: indexPath, animated: true)
		let note = store.notes[indexPath.row]
		let editor = NoteEditorViewController(store: store, noteId: note.id)
		navigationController?.pushViewController(editor, animated: true)
	}
}

final class NoteEditorViewController: UIViewController {
	private let store: NotesStore
	private var noteId: UUID?
	private var wasDeleted = false

	private let textView: UITextView = {
		let tv = UITextView()
		tv.translatesAutoresizingMaskIntoConstraints = false
		tv.font = UIFont.preferredFont(forTextStyle: .body)
		tv.isEditable = true
		tv.accessibilityIdentifier = "noteEditor"
		return tv
	}()

	init(store: NotesStore, noteId: UUID?) {
		self.store = store
		self.noteId = noteId
		super.init(nibName: nil, bundle: nil)
	}

	required init?(coder: NSCoder) {
		fatalError("init(coder:) has not been implemented")
	}

	override func viewDidLoad() {
		super.viewDidLoad()
		view.backgroundColor = .systemBackground

		if let noteId, let existing = store.note(with: noteId) {
			textView.text = existing.content
		}

		view.addSubview(textView)
		NSLayoutConstraint.activate([
			textView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 8),
			textView.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor, constant: 12),
			textView.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor, constant: -12),
			textView.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -8),
		])

		let doneButton = UIBarButtonItem(
			title: "Done",
			style: .done,
			target: self,
			action: #selector(doneTapped)
		)
		doneButton.accessibilityIdentifier = "Done"
		doneButton.accessibilityLabel = "Done"

		let deleteButton = UIBarButtonItem(
			title: "Delete",
			style: .plain,
			target: self,
			action: #selector(deleteTapped)
		)
		deleteButton.tintColor = .systemRed
		deleteButton.accessibilityIdentifier = "Delete"
		deleteButton.accessibilityLabel = "Delete"

		navigationItem.rightBarButtonItems = [doneButton, deleteButton]
	}

	override func viewDidAppear(_ animated: Bool) {
		super.viewDidAppear(animated)
		textView.becomeFirstResponder()
	}

	override func viewWillDisappear(_ animated: Bool) {
		super.viewWillDisappear(animated)
		if !wasDeleted {
			persistNote()
		}
	}

	private func persistNote() {
		noteId = store.save(id: noteId, content: textView.text ?? "")
	}

	@objc private func doneTapped() {
		persistNote()
		navigationController?.popViewController(animated: true)
	}

	@objc private func deleteTapped() {
		wasDeleted = true
		if let noteId {
			store.delete(id: noteId)
		}
		navigationController?.popViewController(animated: true)
	}
}

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
	var window: UIWindow?
	private let store = NotesStore()

	func application(
		_ application: UIApplication,
		didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
	) -> Bool {
		let window = UIWindow(frame: UIScreen.main.bounds)
		let root = NotesListViewController(store: store)
		window.rootViewController = UINavigationController(rootViewController: root)
		window.makeKeyAndVisible()
		self.window = window
		return true
	}
}
