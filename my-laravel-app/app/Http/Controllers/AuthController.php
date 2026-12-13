<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use App\Mail\UserVerifiedMail;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Step 1 validation without creating a user in the database.
     */
    public function validateStep1(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'lastname' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:8',
        ]);

        return response()->json([
            'valid' => true,
            'message' => 'Step 1 validated.',
        ], 200);
    }

    /**
     * Check username availability without creating a user in the database.
     */
    public function checkUsername(Request $request)
    {
        $validated = $request->validate([
            'name_user' => 'required|string|max:255',
        ]);

        $username = strtolower(trim($validated['name_user']));
        $exists = User::where('name_user', $username)->exists();

        if ($exists) {
            return response()->json([
                'available' => false,
                'message' => 'This username is already taken.',
            ], 422);
        }

        return response()->json([
            'available' => true,
            'name_user' => $username,
        ], 200);
    }

    /**
     * Complete full multi-step registration atomically and save to database with PENDING verification.
     */
    public function completeRegistration(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'lastname' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:8',
            'name_user' => 'required|string|max:255|unique:users,name_user',
            'typeUser' => 'required|in:freelancer,client',
            'jobTitle' => 'required|string|max:255',
            'specialization' => 'required|string|max:255',
            'bio' => 'required|string',
            'skills' => 'required|array|min:1',
            'tell_us_about' => 'required_if:typeUser,client|nullable|string|in:search,products,social,newsletter,article,other',
            'portfolios' => 'required_if:typeUser,freelancer|array|min:1',
            'portfolios.*.title' => 'required_if:typeUser,freelancer|string|max:255',
            'portfolios.*.description' => 'required_if:typeUser,freelancer|string',
            'portfolios.*.project_date' => 'nullable|date',
            'portfolios.*.skills' => 'nullable|string',
            'portfolios.*.image_data' => 'required_if:typeUser,freelancer|string',
            'portfolios.*.attachment_data' => 'nullable|string',
            'portfolios.*.attachment_name' => 'nullable|string|max:255',
            'admission_answers' => 'required_if:typeUser,freelancer|array|size:5',
        ]);

        $typeUser = $validated['typeUser'];

        // Verify admission test answers on the backend for freelancers
        $admissionScore = null;
        $admissionTotal = null;
        $admissionPassed = null;

        if ($typeUser === 'freelancer') {
            $expectedAnswers = ['1' => 0, '2' => 0, '3' => 0, '4' => 0, '5' => 0];
            $answers = $validated['admission_answers'] ?? [];
            $score = 0;

            foreach ($expectedAnswers as $qId => $correctIdx) {
                $submitted = $answers[$qId] ?? $answers[(int) $qId] ?? null;
                if ($submitted !== null && (int) $submitted === $correctIdx) {
                    $score++;
                }
            }

            if ($score < 5) {
                return response()->json([
                    'message' => 'You must pass the admission test (5/5) before completing registration.',
                    'admission_score' => $score,
                    'admission_total' => 5,
                ], 422);
            }

            $admissionScore = $score;
            $admissionTotal = 5;
            $admissionPassed = true;
        }

        $user = \Illuminate\Support\Facades\DB::transaction(function () use ($validated, $typeUser, $admissionScore, $admissionTotal, $admissionPassed) {
            $user = User::create([
                'name' => $validated['name'],
                'last_name' => $validated['lastname'],
                'name_user' => strtolower(trim($validated['name_user'])),
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'typeUser' => $typeUser,
                'jobTitle' => $validated['jobTitle'],
                'specialization' => $validated['specialization'],
                'bio' => $validated['bio'],
                'skills' => json_encode(array_values($validated['skills'])),
                'tell_us_about' => $typeUser === 'client' ? ($validated['tell_us_about'] ?? null) : null,
                'admission_score' => $admissionScore,
                'admission_total' => $admissionTotal,
                'admission_passed' => $admissionPassed,
                'registration_completed_at' => now(),
                'verified' => 'PENDING',
            ]);

            if ($typeUser === 'freelancer' && !empty($validated['portfolios'])) {
                foreach ($validated['portfolios'] as $item) {
                    $imagePath = $this->storeBase64Upload($item['image_data'], 'portfolios', 'png');

                    $portfolio = \App\Models\Portfolio::create([
                        'user_id' => $user->id,
                        'title' => $item['title'],
                        'description' => $item['description'],
                        'project_date' => $item['project_date'] ?? null,
                        'skills' => $item['skills'] ?? null,
                        'image_path' => $imagePath,
                        'is_verified' => 'PENDING',
                    ]);

                    if (!empty($item['attachment_data'])) {
                        $ext = pathinfo($item['attachment_name'] ?? 'file.pdf', PATHINFO_EXTENSION) ?: 'bin';
                        $attPath = $this->storeBase64Upload($item['attachment_data'], 'portfolio_attachments', $ext);
                        \App\Models\PortfolioAttachment::create([
                            'portfolio_id' => $portfolio->id,
                            'file_path' => $attPath,
                            'file_name' => $item['attachment_name'] ?? basename($attPath),
                            'file_type' => $ext,
                            'file_size' => \Illuminate\Support\Facades\Storage::disk('public')->size($attPath),
                        ]);
                    }
                }
            }

            return $user;
        });

        return response()->json([
            'message' => 'Registration completed successfully. Your account is pending admin verification.',
            'pending_verification' => true,
            'user' => $user->load('portfolios.attachments'),
        ], 201);
    }

    /**
     * Decode a base64 Data URL and store it on the public disk.
     */
    private function storeBase64Upload(string $dataUrl, string $directory, string $fallbackExt = 'png'): string
    {
        $ext = $fallbackExt;
        $raw = $dataUrl;

        if (preg_match('/^data:([^;]+);base64,(.*)$/s', $dataUrl, $matches)) {
            $mime = $matches[1];
            $raw = $matches[2];
            $mimeMap = [
                'image/jpeg' => 'jpg',
                'image/jpg' => 'jpg',
                'image/png' => 'png',
                'image/webp' => 'webp',
                'image/gif' => 'gif',
                'application/pdf' => 'pdf',
                'application/zip' => 'zip',
            ];
            $ext = $mimeMap[$mime] ?? $fallbackExt;
        }

        $binary = base64_decode($raw, true);
        if ($binary === false) {
            throw new \InvalidArgumentException('Invalid uploaded file payload.');
        }

        $filename = uniqid('', true) . '_' . time() . '.' . $ext;
        $path = $directory . '/' . $filename;
        \Illuminate\Support\Facades\Storage::disk('public')->put($path, $binary);

        return $path;
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'lastname' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:8',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'last_name' => $validated['lastname'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'verified' => 'PENDING',
        ]);

        return response()->json([
            'message' => 'Registration successful. Your account is pending verification by an administrator.',
            'pending_verification' => true,
            'user' => $user,
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Invalid credentials.',
            ], 401);
        }

        if (!$user->isVerified()) {
            $status = strtoupper((string) ($user->verified ?? 'PENDING'));
            return response()->json([
                'message' => $status === 'NO'
                    ? 'Your account verification was rejected by an administrator. Please contact support.'
                    : 'Your account is still pending verification. You will be able to log in once an administrator approves your account.',
                'pending_verification' => $status !== 'NO',
                'verified_status' => $status,
            ], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'User logged in successfully',
            'user' => $user,
            'token' => $token,
        ], 200);
    }
    public function register2(Request $request)
{
    $user = User::find($request->id);

    if ($user) {
        $request->validate([
            'verified' => 'sometimes|in:YES,NO,PENDING',
        ]);

        $oldStatus = $user->verified;
        $user->name_user = $request->name_user;
        $user->typeUser = $request->typeUser;

        if ($request->has('verified')) {
            $user->verified = $request->verified;
        }

        $user->save();
        $this->dispatchVerificationEmailIfNeeded($user, $oldStatus);
    }

    return response()->json([
        'message' => 'User registered successfully',
        'user' => $user,
    ], 201);
}
    public function register3(Request $request)
    {
        $user = User::find($request->id);

        if ($user) {
            $request->validate([
                'verified' => 'sometimes|in:YES,NO,PENDING',
                'typeUser' => 'sometimes|string',
                'hide_profile_picture' => 'sometimes|boolean',
                'hide_profile' => 'sometimes|boolean',
            ]);

            $oldStatus = $user->verified;
            $user->specialization = $request->specialization;
            $user->bio = $request->bio;
            $user->jobTitle = $request->jobTitle;
            $user->skills = $request->skills;

            if ($request->has('verified')) {
                $user->verified = $request->verified;
            }
            
            if ($request->has('typeUser')) {
                $user->typeUser = $request->typeUser;
            }

            if ($request->has('hide_profile_picture')) {
                $user->hide_profile_picture = $request->hide_profile_picture;
            }

            if ($request->has('hide_profile')) {
                $user->hide_profile = $request->hide_profile;
            }

            // Basic Info for Clients/Freelancers
            if ($request->has('name')) {
                $user->name = $request->name;
            }
            if ($request->has('last_name')) {
                $user->last_name = $request->last_name;
            }

            // Handle profile image upload
            if ($request->hasFile('profile_image')) {
                $this->handleProfileImage($request, $user);
            }

            $user->save();
            $this->dispatchVerificationEmailIfNeeded($user, $oldStatus);
        }

        return response()->json([
            'message' => 'User registered successfully',
            'user' => $user,
        ], 201);
    }

    public function updatePersonal(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            if ($request->has('id')) {
                $user = User::find($request->id);
            }
            if (!$user) {
                return response()->json(['message' => 'Unauthenticated.'], 401);
            }
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'last_name' => 'sometimes|string|max:255',
            'country' => 'nullable|string|max:255',
            'gender' => 'nullable|string|in:Male,Female,Other,Prefer not to say',
            'birthday' => 'nullable|date',
            'phone_number' => 'nullable|string|max:20',
            'profile_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        if ($request->has('name')) $user->name = $validated['name'];
        if ($request->has('last_name')) $user->last_name = $validated['last_name'];
        if ($request->has('country')) $user->country = $validated['country'];
        if ($request->has('gender')) $user->gender = $validated['gender'];
        if ($request->has('birthday')) $user->birthday = $validated['birthday'];
        if ($request->has('phone_number')) $user->phone_number = $validated['phone_number'];

        if ($request->hasFile('profile_image')) {
            $this->handleProfileImage($request, $user);
        }

        $user->save();

        return response()->json([
            'message' => 'Personal information updated successfully',
            'user' => $user,
        ]);
    }

    public function getAuth(Request $request)
    {
        $user = $request->user();

        $notifications = $user->notifications()
            ->with('sender:id,name,last_name,name_user,profile')
            ->latest()
            ->get();
        
        // Categorize notifications
        $user->system_notifications = $notifications->where('type', '!=', 'new_message')->values();
        $user->message_notifications = $notifications->where('type', 'new_message')->values();

        return response()->json([
            'message' => 'Authenticated user',
            'user' => $user,
        ], 200);
    }

    public function logout(Request $request)
    {
        // Revoke the current access token
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully',
        ], 200);
    }
    public function users()
    {
        $users = User::all();

        return response()->json([
            'message' => 'All users fetched successfully',
            'users' => $users,
        ], 200);
    }

    public function freelancers()
    {
        $freelancers = User::where('typeUser', 'freelancer')->get();

        return response()->json([
            'message' => 'Freelancers fetched successfully',
            'users' => $freelancers,
        ], 200);
    }

    public function getProfile($name_user)
    {
        $user = User::where('name_user', $name_user)
            ->with([
                'portfolios',
                'receivedRatings' => function ($q) {
                    $q->latest();
                },
                'receivedRatings.rater',
                'receivedRatings.project',
                'receivedRatings.project.skills.category',
            ])
            ->firstOrFail();

        $completedProjectsCount = \App\Models\Project::where('status', 'completed')
            ->where(function ($q) use ($user) {
                $q->whereHas('projectWorking', function ($sub) use ($user) {
                    $sub->where('freelancer_id', $user->id);
                })->orWhereHas('applicants', function ($sub) use ($user) {
                    $sub->where('users.id', $user->id)->where('project_user.status', 'accepted');
                });
            })
            ->count();

        $user->completed_projects_count = $completedProjectsCount;

        return response()->json([
            'user' => $user,
        ], 200);
    }

    private function handleProfileImage(Request $request, User $user): void
    {
        $file = $request->file('profile_image');
        $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs('profiles', $filename, 'public');
        
        // Delete old profile if it's stored locally
        if ($user->profile && \Str::startsWith($user->profile, 'http://127.0.0.1:8000/storage/profiles/')) {
            $oldPath = str_replace('http://127.0.0.1:8000/storage/', '', $user->profile);
            \Storage::disk('public')->delete($oldPath);
        }
        
        $user->profile = 'http://127.0.0.1:8000/storage/' . $path;
    }

    private function dispatchVerificationEmailIfNeeded(User $user, ?string $oldStatus): void
    {
        if ($oldStatus !== 'YES' && $user->verified === 'YES') {
            \Log::info("Queuing verification email to: " . $user->email . " with a 2-minute delay.");
            Mail::to($user->email)->later(now()->addMinutes(2), new UserVerifiedMail($user));
            \Log::info("Verification email queued successfully to: " . $user->email);
        } elseif ($oldStatus !== 'NO' && $user->verified === 'NO') {
            \Log::info("Sending no verification email to: " . $user->email);
            Mail::to($user->email)->send(new \App\Mail\UserNotVerifiedMail($user));
            \Log::info("No verification email sent successfully to: " . $user->email);
        }
    }
}